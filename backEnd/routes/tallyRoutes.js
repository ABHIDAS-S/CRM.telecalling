import express from "express"
import tallyAuthMiddleware, { margAuthMiddleware } from "../middleware/tallyAuthMiddleware.js"
import mongoose from "mongoose"
import { TallyImport } from "../model/tallyImportSchema.js"
import { publicJob, receiveTallyImport } from "../services/tallyImportService.js"

function importRoutes(auth) {
  const router = express.Router()
  router.use(auth)
  router.get("/status", (req, res) => {
    res.json({ authenticated: true, sourceCompanyId: req.tallyIntegration.sourceCompanyId })
  })
  router.post("/imports", receiveTallyImport)
  router.get("/imports/:id", async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid import ID." })
      const { sourceCompanyId, branch } = req.tallyIntegration
      const branchFilter = branch === "Tally" ? { $in: ["Tally", null] } : branch
      const job = await TallyImport.findOne({
        _id: req.params.id, sourceCompanyId, branch: branchFilter, importMethod: { $ne: "excel" },
      }).lean()
      if (!job) return res.status(404).json({ message: "Import not found." })
      res.json(publicJob(job))
    } catch { res.status(503).json({ message: "Import service is temporarily unavailable." }) }
  })
  router.use((req, res) => {
    res.status(404).json({ message: `${req.tallyIntegration.branch} endpoint not found.` })
  })
  return router
}

export default importRoutes(tallyAuthMiddleware)
export const margRoutes = importRoutes(margAuthMiddleware)
