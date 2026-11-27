import express from "express"
import mongoose from "mongoose"
import authMiddleware from "../middleware/authMiddleware.js"
import models from "../model/auth/authSchema.js"
import AssignCustomer from "../model/secondaryUser/assignCustomerSchema.js"
import Customer from "../model/secondaryUser/tallyCustomerSchema.js"
import CustomerCall, { callOutcomes } from "../model/secondaryUser/customerCallSchema.js"
import { TALLY_COMPANY } from "../config/tally.js"

const router = express.Router()
const isId = value => typeof value === "string" && /^[a-f0-9]{24}$/i.test(value)
const pageSize = 50
const noCallsOutcome = "Not Yet Called"
const customerFields = "_id Customer Company Contactperson Mobilenumber ContactNumber Emailid Address address2 address3 location State Pincode Tallyserialno"

router.use(authMiddleware, async (req, res, next) => {
  try {
    if (!isId(req.owner?.userId) || !await models.Staff.exists({ _id: req.owner.userId })) {
      return res.status(403).json({ message: "A staff account is required." })
    }
    next()
  } catch {
    res.status(503).json({ message: "Unable to verify your staff account." })
  }
})

router.get("/", async (req, res) => {
  const { after, outcome } = req.query
  if (after !== undefined && !isId(after)) return res.status(400).json({ message: "Invalid customer cursor." })
  if (outcome !== undefined && !callOutcomes.includes(outcome)) {
    return res.status(400).json({ message: "Invalid customer outcome." })
  }
  try {
    const staffId = new mongoose.Types.ObjectId(req.owner.userId)
    const [{ page, counts }] = await AssignCustomer.aggregate([
      { $match: { staffId } },
      { $lookup: {
        from: Customer.collection.name, localField: "_id", foreignField: "_id",
        pipeline: [
          { $match: { sourceCompanyId: TALLY_COMPANY } },
          { $project: Object.fromEntries([...customerFields.split(" "), "name"].map(field => [field, 1])) },
        ],
        as: "customer",
      } },
      { $unwind: "$customer" },
      { $lookup: {
        from: CustomerCall.collection.name, localField: "_id", foreignField: "customerId",
        pipeline: [
          { $sort: { _id: -1 } },
          { $limit: 1 },
          { $project: { outcome: 1, remarks: 1, followUpDate: 1 } },
        ],
        as: "latestCall",
      } },
      { $set: { outcome: { $first: "$latestCall.outcome" } } },
      { $facet: {
        counts: [{ $group: { _id: "$outcome", count: { $sum: 1 } } }],
        page: [
          { $match: {
            ...(outcome ? { outcome } : {}),
            ...(after ? { _id: { $gt: new mongoose.Types.ObjectId(after) } } : {}),
          } },
          { $sort: { _id: 1 } },
          { $limit: pageSize + 1 },
          { $replaceWith: { $mergeObjects: ["$customer", { latestCall: { $first: "$latestCall" } }] } },
        ],
      } },
    ])
    const customers = page.slice(0, pageSize)
    for (const customer of customers) customer.Customer = customer.name || customer.Customer
    const outcomeCounts = Object.fromEntries(counts.filter(row => row._id).map(row => [row._id, row.count]))
    const total = outcome ? (outcomeCounts[outcome] ?? 0) : counts.reduce((sum, row) => sum + row.count, 0)
    res.json({ data: customers, total, outcomeCounts, outcomes: callOutcomes, nextCursor: page.length > pageSize ? customers.at(-1)._id : null })
  } catch {
    res.status(503).json({ message: "Unable to load your assigned customers." })
  }
})

router.get("/calls", async (req, res) => {
  const { outcome, before } = req.query
  if ((outcome !== undefined && outcome !== noCallsOutcome && !callOutcomes.includes(outcome)) ||
      (before !== undefined && (!outcome || !isId(before)))) {
    return res.status(400).json({ message: "Invalid call history filter." })
  }
  try {
    const staffId = new mongoose.Types.ObjectId(req.owner.userId)
    const [{ counts, calls }] = await AssignCustomer.aggregate([
      { $match: { staffId } },
      { $lookup: {
        from: Customer.collection.name, localField: "_id", foreignField: "_id",
        pipeline: [{ $match: { sourceCompanyId: TALLY_COMPANY } }, { $project: { name: 1, Customer: 1, Contactperson: 1 } }],
        as: "customer",
      } },
      { $unwind: "$customer" },
      { $lookup: {
        from: CustomerCall.collection.name, localField: "_id", foreignField: "customerId",
        pipeline: [{ $project: { outcome: 1, followUpDate: 1, remarks: 1 } }],
        as: "calls",
      } },
      { $unwind: "$calls" },
      { $facet: {
        counts: [{ $group: { _id: "$calls.outcome", count: { $sum: 1 } } }],
        calls: [
          { $match: {
            "calls.outcome": outcome ?? null,
            ...(before ? { "calls._id": { $lt: new mongoose.Types.ObjectId(before) } } : {}),
          } },
          { $sort: { "calls._id": -1 } },
          { $limit: pageSize + 1 },
          { $project: {
            _id: "$calls._id", customerId: "$_id", outcome: "$calls.outcome",
            followUpDate: "$calls.followUpDate", remarks: "$calls.remarks",
            customerName: { $ifNull: ["$customer.name", "$customer.Customer", "$customer.Contactperson", "Customer unavailable"] },
          } },
        ],
      } },
    ])
    const noCallScope = { staffId, ...(calledCustomerIds.length ? { _id: { $nin: calledCustomerIds } } : {}) }
    const noCallCount = await AssignCustomer.countDocuments(noCallScope)
    const calls = outcome === noCallsOutcome
      ? await AssignCustomer.find({ ...noCallScope, ...(before ? { _id: { $lt: before } } : {}) })
        .select("_id").sort({ _id: -1 }).limit(pageSize + 1).lean()
      : outcome ? await CustomerCall.find({ staffId, outcome, ...(before ? { _id: { $lt: before } } : {}) })
        .select("customerId outcome followUpDate remarks").sort({ _id: -1 }).limit(pageSize + 1).lean()
      : []
    const page = calls.slice(0, pageSize)
    res.json({
      counts: Object.fromEntries(counts.map(row => [row._id, row.count])),
      data: page,
      nextCursor: calls.length > pageSize ? page.at(-1)._id : null,
    })
  } catch {
    res.status(503).json({ message: "Unable to load your call history." })
  }
})

router.post("/:customerId/calls", async (req, res) => {
  const { customerId } = req.params
  const { outcome, followUpDate = null, primeAttention = false, remarks = "" } = req.body || {}
  if (!isId(customerId) || !callOutcomes.includes(outcome) || typeof primeAttention !== "boolean" ||
      typeof remarks !== "string" || remarks.trim().length > 4000 ||
      (followUpDate !== null && (typeof followUpDate !== "string" || !Number.isFinite(Date.parse(followUpDate))))) {
    return res.status(400).json({ message: "Enter a valid call outcome, follow-up date and remarks." })
  }
  const staffId = req.owner.userId
  try {
    const [assignment, customer] = await Promise.all([
      AssignCustomer.exists({ _id: customerId, staffId }),
      Customer.exists({ _id: customerId, sourceCompanyId: TALLY_COMPANY }),
    ])
    if (!assignment || !customer) return res.status(404).json({ message: "This customer is no longer assigned to you." })
    const call = await CustomerCall.create({ customerId, staffId, outcome, followUpDate, primeAttention, remarks })
    res.status(201).json({ id: call._id })
  } catch {
    res.status(503).json({ message: "Unable to save call details." })
  }
})

export default router
