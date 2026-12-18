import express from "express"
import mongoose from "mongoose"
import { getPincodeData } from "@optiwari.india/pincode-india"
import authMiddleware from "../middleware/authMiddleware.js"
import models from "../model/auth/authSchema.js"
import Customer from "../model/secondaryUser/tallyCustomerSchema.js"
import CustomerCall, { callOutcomes } from "../model/secondaryUser/customerCallSchema.js"
import AssignCustomer from "../model/secondaryUser/assignCustomerSchema.js"
import { TallyImport, TallyRejectedRow } from "../model/tallyImportSchema.js"
import { listExcelImportBranches, publicJob, stageTallyImport } from "../services/tallyImportService.js"
import { tallyFields } from "../services/tallyRecords.js"
import { INDIA_UTC_OFFSET_MS, TALLY_COMPANY } from "../config/tally.js"

const router = express.Router()
const isId = value => typeof value === "string" && /^[a-f0-9]{24}$/i.test(value)
const isSerial = value => typeof value === "string" && /^\d{1,200}$/.test(value)
const numericSerialCollation = { locale: "en", numericOrdering: true }
router.use(authMiddleware)
// The current integration is a single configured company and admin-only report.
router.use(async (req, res, next) => {
  try {
    const userId = req.owner?.userId
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(403).json({ message: "Administrator access is required." })
    }
    // Login resolves users from both collections. Staff registration also
    // supports the Admin role; collection membership alone is not the role.
    const adminAccount = await models.Admin.findById(userId).select("role").lean()
    const account = adminAccount || await models.Staff.findById(userId).select("role").lean()
    if (account?.role !== "Admin") {
      return res.status(403).json({ message: "Administrator access is required." })
    }
    req.tallySourceCompanyId = TALLY_COMPANY
    next()
  } catch { res.status(503).json({ message: "Report service is temporarily unavailable." }) }
})
router.get("/", async (req, res) => {
  try {
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50))
    const filter = { sourceCompanyId: req.tallySourceCompanyId }
    const { start, end } = req.query
    const hasRange = start !== undefined || end !== undefined
    if (hasRange && (!isSerial(start) || !isSerial(end) || BigInt(start) > BigInt(end))) {
      return res.status(400).json({ message: "Enter a valid start and end serial number in ascending order." })
    }
    if (req.query.after) {
      if (typeof req.query.after !== "string" || !/^[a-f0-9]{24}$/i.test(req.query.after)) return res.status(400).json({ message: "Invalid cursor." })
      filter._id = { $gt: new mongoose.Types.ObjectId(req.query.after) }
    }
    if (req.query.serial) {
      if (typeof req.query.serial !== "string" || req.query.serial.length > 200) return res.status(400).json({ message: "Invalid serial number." })
      filter.Tallyserialno = req.query.serial.trim()
    }
    if (hasRange) {
      filter.$and = [{ Tallyserialno: { $regex: /^\d+$/, $gte: start, $lte: end } }]
    }
    if (req.query.search !== undefined) {
      if (typeof req.query.search !== "string" || req.query.search.length > 100) {
        return res.status(400).json({ message: "Invalid customer search." })
      }
      const query = req.query.search.trim()
      if (query) {
        const pattern = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        filter.$or = ["name", "Customer", "Contactperson", "Mobilenumber", "ContactNumber", "Emailid", "Tallyserialno", "branch"]
          .map(field => ({ [field]: { $regex: pattern, $options: "i" } }))
        const branch = { camet: "Tally", accuanet: "Marg" }[query.toLowerCase()]
        if (typeof branch === "string") filter.$or.push({ branch })
      }
    }
    const projection = Object.fromEntries(tallyFields.map(field => [field, 1]))
    projection.branch = 1
    projection.branchId = 1
    projection.Customer = { $ifNull: ["$name", "$Customer"] }
    // Keep GST visible for rows imported before the agreed field capitalization.
    projection.Gstno = { $ifNull: ["$Gstno", "$gstNo"] }
    const report = Customer.aggregate([
      { $match: filter },
      { $sort: { _id: 1 } },
      { $lookup: {
        from: AssignCustomer.collection.name, localField: "_id", foreignField: "_id",
        pipeline: [{ $match: { staffId: { $type: "objectId" } } }, { $project: { _id: 1 } }],
        as: "assignment",
      } },
      { $match: { "assignment.0": { $exists: false } } },
      { $limit: limit + 1 },
      { $project: projection },
    ])
    if (hasRange) report.collation(numericSerialCollation)
    const rows = await report
    const hasMore = rows.length > limit
    const data = rows.slice(0, limit)
    const nextCursor = hasMore ? String(data[data.length - 1]._id) : null
    res.json({ data, nextCursor })
  } catch { res.status(503).json({ message: "Report service is temporarily unavailable." }) }
})
function callSummaryDateRange(period, date) {
  // Use UTC calendar arithmetic on the India-local date.
  const start = new Date(Date.now() + INDIA_UTC_OFFSET_MS)
  start.setUTCHours(0, 0, 0, 0)

  switch (period) {
    case "today": break
    case "yesterday": start.setUTCDate(start.getUTCDate() - 1); break
    case "this-week": start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7); break
    case "this-month": start.setUTCDate(1); break
    case "month":
    case "date": {
      const pattern = period === "month" ? /^\d{4}-\d{2}$/ : /^\d{4}-\d{2}-\d{2}$/
      if (typeof date !== "string" || !pattern.test(date)) return null
      const day = period === "month" ? `${date}-01` : date
      start.setTime(Date.parse(`${day}T00:00:00Z`))
      if (!Number.isFinite(start.getTime()) || start.toISOString().slice(0, 10) !== day) return null
      break
    }
    default: return null
  }

  const end = new Date(start)
  if (period === "month" || period === "this-month") end.setUTCMonth(end.getUTCMonth() + 1)
  else end.setUTCDate(end.getUTCDate() + (period === "this-week" ? 7 : 1))

  return { $gte: new Date(start.getTime() - INDIA_UTC_OFFSET_MS), $lt: new Date(end.getTime() - INDIA_UTC_OFFSET_MS) }
}

router.get("/call-summary", async (req, res) => {
  try {
    const { period = "all", date } = req.query
    const pipeline = []
    if (period !== "all") {
      const range = callSummaryDateRange(period, date)
      if (!range) return res.status(400).json({ message: "Choose a valid date filter." })
      pipeline.push({ $match: { createdAt: range } })
    }
    pipeline.push({ $group: { _id: { staffId: "$staffId", outcome: "$outcome" }, count: { $sum: 1 } } })
    const [staff, counts, assignments] = await Promise.all([
      models.Staff.find().select("name").sort({ name: 1, _id: 1 }).lean(),
      CustomerCall.aggregate(pipeline),
      AssignCustomer.aggregate([
        { $lookup: {
          from: Customer.collection.name, localField: "_id", foreignField: "_id",
          pipeline: [{ $match: { sourceCompanyId: req.tallySourceCompanyId } }, { $project: { _id: 1 } }],
          as: "customer",
        } },
        { $match: { "customer.0": { $exists: true } } },
        { $group: { _id: "$staffId", count: { $sum: 1 } } },
      ]),
    ])
    const assignedCounts = new Map(assignments.map(({ _id, count }) => [String(_id), count]))
    const staffRows = new Map(staff.map(member => [
      String(member._id), { ...member, assignedCount: assignedCounts.get(String(member._id)) ?? 0, total: 0, outcomes: {} },
    ]))
    const totals = { total: 0, outcomes: {} }
    for (const { _id: { staffId, outcome }, count } of counts) {
      const row = staffRows.get(String(staffId))
      if (!row) continue
      row.total += count
      row.outcomes[outcome] = count
      totals.total += count
      totals.outcomes[outcome] = (totals.outcomes[outcome] || 0) + count
    }
    res.json({ staff: [...staffRows.values()], totals })
  } catch {
    res.status(503).json({ message: "Unable to load the call summary." })
  }
})

router.get("/staff", async (req, res) => {
  try {
    const data = await models.Staff.find().select("name").sort({ name: 1, _id: 1 }).lean()
    res.json({ data })
  } catch { res.status(503).json({ message: "Unable to load staff." }) }
})

router.get("/call-summary/details", async (req, res) => {
  const { staffId, outcome, before, period = "all", date } = req.query
  const range = period === "all" ? null : callSummaryDateRange(period, date)
  if ((staffId !== undefined && !isId(staffId)) || (before !== undefined && !isId(before)) ||
      (outcome !== undefined && !callOutcomes.includes(outcome)) || (period !== "all" && !range)) {
    return res.status(400).json({ message: "Invalid call summary filter." })
  }
  try {
    const calls = await CustomerCall.find({
      ...(staffId ? { staffId } : {}),
      ...(outcome ? { outcome } : {}),
      ...(range ? { createdAt: range } : {}),
      ...(before ? { _id: { $lt: before } } : {}),
    }).select("customerId staffId outcome remarks followUpDate createdAt").sort({ _id: -1 }).limit(51).lean()
    const page = calls.slice(0, 50)
    const ids = page.map(call => call.customerId)
    const [customers, assignments] = await Promise.all([
      Customer.find({ _id: { $in: ids }, sourceCompanyId: req.tallySourceCompanyId }).select("name Customer Contactperson").lean(),
      AssignCustomer.find({ _id: { $in: ids } }).select("staffId").lean(),
    ])
    const byId = rows => new Map(rows.map(row => [String(row._id), row]))
    const customerById = byId(customers)
    const assignmentById = byId(assignments)
    res.json({
      data: page.map(call => {
        const customer = customerById.get(String(call.customerId))
        return {
          ...call,
          customerName: customer?.name || customer?.Customer || customer?.Contactperson || "Customer unavailable",
          assignment: customer ? assignmentById.get(String(call.customerId)) : undefined,
        }
      }),
      nextCursor: calls.length > 50 ? page.at(-1)._id : null,
    })
  } catch {
    res.status(503).json({ message: "Unable to load call details." })
  }
})

router.patch("/call-summary/reassign", async (req, res) => {
  const { fromStaffId, toStaffId, outcome, period = "all", date, callIds } = req.body || {}
  const range = period === "all" ? null : callSummaryDateRange(period, date)
  if (!isId(fromStaffId) || !isId(toStaffId) || fromStaffId.toLowerCase() === toStaffId.toLowerCase() ||
      (outcome !== undefined && !callOutcomes.includes(outcome)) || (period !== "all" && !range) ||
      (callIds !== undefined && (!Array.isArray(callIds) || !callIds.length || !callIds.every(isId)))) {
    return res.status(400).json({ message: "Choose a source staff member, a destination, and valid calls." })
  }
  try {
    if (!await models.Staff.exists({ _id: toStaffId })) {
      return res.status(404).json({ message: "Destination staff member was not found." })
    }
    const filter = {
      staffId: fromStaffId,
      ...(outcome ? { outcome } : {}),
      ...(range ? { createdAt: range } : {}),
      ...(callIds ? { _id: { $in: callIds } } : {}),
    }
    let reassigned = 0
    await CustomerCall.find(filter).select("customerId").lean().cursor().eachAsync(async batch => {
      const customers = await Customer.find({
        _id: { $in: batch.map(call => call.customerId) }, sourceCompanyId: req.tallySourceCompanyId,
      }).select("_id").lean()
      if (!customers.length) return
      const customerIds = new Set(customers.map(customer => String(customer._id)))
      const ids = batch.filter(call => customerIds.has(String(call.customerId))).map(call => call._id)
      // Update ownership first so unfinished call updates can be retried with the same selection.
      await AssignCustomer.bulkWrite(customers.map(({ _id }) => ({
        updateOne: {
          filter: { _id },
          update: { $set: { staffId: toStaffId, assignedBy: req.owner.userId } },
          upsert: true,
        },
      })))
      const result = await CustomerCall.updateMany({ ...filter, _id: { $in: ids } }, { $set: { staffId: toStaffId } })
      reassigned += result.modifiedCount
    }, { batchSize: 250 })
    res.json({ reassigned })
  } catch {
    res.status(503).json({ message: "The transfer could not finish. Retry the same selection to complete it." })
  }
})

router.post("/assign", async (req, res) => {
  const { start, end, customerIds = [], staffId } = req.body || {}
  if (!isId(staffId) || !Array.isArray(customerIds) || !customerIds.every(isId)) {
    return res.status(400).json({ message: "Select a staff member and valid customers." })
  }
  const selectors = []
  if (start !== undefined || end !== undefined) {
    if (!isSerial(start) || !isSerial(end) || BigInt(start) > BigInt(end)) {
      return res.status(400).json({ message: "Enter a valid start and end serial number in ascending order." })
    }
    selectors.push({ Tallyserialno: { $regex: /^\d+$/, $gte: start, $lte: end } })
  }
  if (customerIds.length) selectors.push({ _id: { $in: customerIds } })
  if (!selectors.length) return res.status(400).json({ message: "Select customers or enter a serial range." })

  let assigned = 0
  try {
    if (!await models.Staff.exists({ _id: staffId })) {
      return res.status(404).json({ message: "Staff member was not found." })
    }
    const customers = Customer.find({ sourceCompanyId: req.tallySourceCompanyId, $or: selectors })
      .collation(numericSerialCollation)
      .select("_id").sort({ _id: 1 }).lean().cursor()
    await customers.eachAsync(async batch => {
      await AssignCustomer.bulkWrite(batch.map(({ _id }) => ({
        updateOne: {
          filter: { _id },
          update: { $set: { staffId, assignedBy: req.owner.userId } },
          upsert: true,
        },
      })))
      assigned += batch.length
    }, { batchSize: 500 })
    if (!assigned) return res.status(404).json({ message: "No matching customers found." })
    res.json({ assigned })
  } catch {
    res.status(503).json({ message: "Allocation could not finish. Retry the same selection to complete it." })
  }
})

const taxStates = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab",
  "04": "Chandigarh", "05": "Uttarakhand", "06": "Haryana", "07": "Delhi",
  "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim",
  "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur",
  "15": "Mizoram", "16": "Tripura", "17": "Meghalaya", "18": "Assam",
  "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh",
  "23": "Madhya Pradesh", "24": "Gujarat", "26": "Dadra and Nagar Haveli and Daman and Diu",
  "27": "Maharashtra", "29": "Karnataka", "30": "Goa", "31": "Lakshadweep",
  "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry",
  "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Andhra Pradesh",
}

function stateFromTaxNumber(number) {
  const prefix = number.slice(0, 2)
  if (/^\d{11}$/.test(number)) {
    if (prefix === "25") return "Daman and Diu"
    if (prefix === "26") return "Dadra and Nagar Haveli"
    if (prefix === "28") return "Andhra Pradesh"
    return taxStates[prefix]
  }
  if (/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i.test(number)) {
    return prefix === "38" ? "Ladakh" : taxStates[prefix]
  }
}

function enrichExcelCustomer(record) {
  if (record.Country && record.Country.toLowerCase() !== "india") return record
  const postal = /^[1-9]\d{5}$/.test(record.Pincode) ? getPincodeData(record.Pincode) : null
  const postalState = postal?.state?.toLowerCase().replace(/\b[a-z]/g, letter => letter.toUpperCase())
  const useDefault = !record.Pincode && !record.tin && !record.Gstno
  const inferredState = postalState || stateFromTaxNumber(record.tin) || stateFromTaxNumber(record.Gstno) || (useDefault ? "Kerala" : "")
  record.State ||= inferredState
  if (inferredState) record.Country ||= "India"
  record.location ||= postal?.district || ""
  return record
}

router.get("/import-branches", async (req, res) => {
  try {
    res.json({ data: await listExcelImportBranches() })
  } catch {
    res.status(503).json({ message: "Unable to load import branches." })
  }
})

router.post("/imports", (req, res) => {
  const { data, rowNumbers, exportColumns, branchId } = req.body || {}
  if (!Array.isArray(data) || !data.length || data.length > 10000) {
    return res.status(400).json({ message: "Provide 1 to 10,000 Excel customer rows." })
  }
  if (branchId !== undefined && !isId(branchId)) {
    return res.status(400).json({ message: "Choose a valid branch for the Excel import." })
  }
  if (rowNumbers !== undefined && (!Array.isArray(rowNumbers) || rowNumbers.length !== data.length ||
      rowNumbers.some((row, index) => !Number.isInteger(row) || row < 2 || row > 10001 || (index > 0 && row <= rowNumbers[index - 1])))) {
    return res.status(400).json({ message: "Invalid Excel row numbers." })
  }
  if (exportColumns !== undefined && (!Array.isArray(exportColumns) || !exportColumns.length || exportColumns.length > 50 ||
      exportColumns.some(column => !column || typeof column.key !== "string" || !/^[a-zA-Z][a-zA-Z0-9]{0,59}$/.test(column.key) ||
        typeof column.label !== "string" || !column.label.trim() || column.label.length > 120))) {
    return res.status(400).json({ message: "Invalid Excel column headers." })
  }
  req.tallyIntegration = { sourceCompanyId: req.tallySourceCompanyId }
  return stageTallyImport(req, res, [Buffer.from(JSON.stringify(req.body))], {
    enrichRecord: enrichExcelCustomer, rowNumbers: rowNumbers ?? [], exportColumns, branchId,
  })
})

router.get("/imports/:id/skipped-export", async (req, res) => {
  const { id } = req.params
  if (!isId(id)) return res.status(400).json({ message: "Invalid import ID." })
  try {
    const job = await TallyImport.findOne({ _id: id, sourceCompanyId: req.tallySourceCompanyId })
      .select("skippedExportHeaders skippedRows").lean()
    if (!job?.skippedExportHeaders?.length) return res.status(404).json({ message: "No downloadable rows are available for this import." })
    const issues = (job.skippedRows ?? []).sort((first, second) => first.row - second.row)
    const rows = await TallyRejectedRow.find({ jobId: id, row: { $in: issues.map(issue => issue.row) } })
      .select("row values -_id").sort({ row: 1 }).lean()
    res.json({ headers: job.skippedExportHeaders, rows, issues })
  } catch {
    res.status(503).json({ message: "Unable to download skipped rows." })
  }
})

router.get("/imports/:id/skipped-rows", async (req, res) => {
  const { id } = req.params
  if (!isId(id)) return res.status(400).json({ message: "Invalid import ID." })
  try {
    const job = await TallyImport.findOne({ _id: id, sourceCompanyId: req.tallySourceCompanyId }).select("skippedRows").lean()
    if (!job) return res.status(404).json({ message: "Import was not found." })
    res.json({ data: (job.skippedRows ?? []).sort((first, second) => first.row - second.row) })
  } catch {
    res.status(503).json({ message: "Unable to load skipped rows." })
  }
})

router.get("/imports", async (req, res) => {
  try {
    const jobs = await TallyImport.find({ sourceCompanyId: req.tallySourceCompanyId }).select("-skippedRows").sort({ createdAt: -1 }).limit(10).lean()
    res.json({ data: jobs.map(publicJob) })
  } catch { res.status(503).json({ message: "Report service is temporarily unavailable." }) }
})
export default router
