import { Router } from "express";
import { openCodeService } from "../services/opencode.js";
import type { RequestWithLogger } from "../logger/middleware.js";

const router = Router();

router.get("/", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const providers = await openCodeService.getProviders();
    res.json(providers);
  } catch (error) {
    log?.error("Error getting models:", { error });
    res.status(503).json({ error: "OpenCode server unavailable" });
  }
});

export default router;
