import mongoose from "mongoose"

const jobSchema = new mongoose.Schema({
  sourceCompanyId: { type: String, required: true },
  requestId: { type: String, required: true },
  checksum: { type: String, required: true },
  generation: { type: Number, required: true },
  branch: { type: String, enum: ["Tally", "Marg"] },
  branchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branch" },
  importMethod: { type: String, enum: ["api", "excel"] },
  active: { type: Boolean, default: true },
  status: { type: String, enum: ["uploading", "queued", "processing", "completed", "failed"], default: "uploading" },
  total: { type: Number, default: 0 },
  processed: { type: Number, default: 0 },
  batchCount: { type: Number, default: 0 },
  nextBatch: { type: Number, default: 0 },
  attempts: { type: Number, default: 0 },
  leaseToken: String,
  leaseUntil: Date,
  heartbeatAt: { type: Date, default: Date.now },
  error: String,
  skipped: { type: Number, default: 0 },
  duplicateSkipped: { type: Number, default: 0 },
  skippedExportHeaders: { type: [String], default: undefined },
  skippedRows: {
    type: [{ _id: false, row: Number, customer: String, reason: String }],
    default: undefined,
  },
}, { timestamps: true })
jobSchema.index({ sourceCompanyId: 1, requestId: 1 }, { unique: true })
jobSchema.index({ sourceCompanyId: 1, active: 1 }, { unique: true, partialFilterExpression: { active: true } })
jobSchema.index({ status: 1, leaseUntil: 1, createdAt: 1 })
jobSchema.index({ sourceCompanyId: 1, createdAt: -1 })

const batchSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, required: true },
  sequence: { type: Number, required: true },
  records: { type: [mongoose.Schema.Types.Mixed], required: true },
  excelRows: { type: [{ _id: false, row: Number, values: { type: [String], default: undefined } }], default: undefined },
  expiresAt: { type: Date, required: true },
})
batchSchema.index({ jobId: 1, sequence: 1 }, { unique: true })
batchSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const sequenceSchema = new mongoose.Schema({ _id: String, value: { type: Number, default: 0 } })
const rejectedRowSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, required: true },
  row: { type: Number, required: true },
  values: { type: [String], required: true },
})
rejectedRowSchema.index({ jobId: 1, row: 1 }, { unique: true })

export const TallyImport = mongoose.model("TallyImport", jobSchema)
export const TallyRejectedRow = mongoose.model("TallyRejectedRow", rejectedRowSchema)
export const TallyBatch = mongoose.model("TallyBatch", batchSchema)
export const TallySequence = mongoose.model("TallySequence", sequenceSchema)
