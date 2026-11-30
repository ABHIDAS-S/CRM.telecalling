import { createHash, timingSafeEqual } from "node:crypto"
import { TALLY_COMPANY } from "../config/tally.js"

function integrationAuth(branch, hashVariable, keyHeader) {
  return (req, res, next) => {
    const keyHash = process.env[hashVariable] || ""
    if (!/^[a-f0-9]{64}$/i.test(keyHash)) {
      return res.status(503).json({ message: `${branch} integration is not configured.` })
    }

    const supplied = req.get(keyHeader)
    if (typeof supplied !== "string" || supplied.length < 32 || supplied.length > 512) {
      return res.status(401).json({ message: `Unauthorized ${branch} request.` })
    }
    const suppliedHash = createHash("sha256").update(supplied).digest()
    if (!timingSafeEqual(Buffer.from(keyHash, "hex"), suppliedHash)) {
      return res.status(401).json({ message: `Unauthorized ${branch} request.` })
    }

    // The authenticated endpoint determines the import source.
    req.tallyIntegration = { sourceCompanyId: TALLY_COMPANY, branch }
    next()
  }
}

export default integrationAuth("Tally", "TALLY_API_KEY_SHA256", "X-Tally-API-Key")
export const margAuthMiddleware = integrationAuth("Marg", "MARG_API_KEY_SHA256", "X-Marg-API-Key")
