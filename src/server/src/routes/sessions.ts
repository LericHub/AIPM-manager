import { Router } from "express";
import * as sessionService from "../services/session.js";
import type { RequestWithLogger } from "../logger/middleware.js";

const router = Router();

router.get("/:sessionId", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const session = await sessionService.getSession(req.params.sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.json(session);
  } catch (error) {
    log?.error("Error getting session:", { error, sessionId: req.params.sessionId });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:sessionId/model", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const model = await sessionService.getSessionModel(req.params.sessionId);
    if (!model) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.json(model);
  } catch (error) {
    log?.error("Error getting session model:", { error, sessionId: req.params.sessionId });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:sessionId/model", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const { providerId, modelId } = req.body;
    if (!providerId || !modelId) {
      return res.status(400).json({ error: "providerId and modelId are required" });
    }

    const model = await sessionService.setSessionModel(req.params.sessionId, providerId, modelId);
    if (!model) {
      return res.status(404).json({ error: "Session not found" });
    }

    res.json(model);
  } catch (error) {
    if (error instanceof Error && error.message === "Invalid provider or model") {
      return res.status(400).json({ error: error.message });
    }

    log?.error("Error setting session model:", { error, sessionId: req.params.sessionId });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:sessionId/messages", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const messages = await sessionService.getSessionMessages(req.params.sessionId);
    res.json(messages);
  } catch (error) {
    log?.error("Error getting messages:", { error, sessionId: req.params.sessionId });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:sessionId/compose", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const result = await sessionService.composeSession(req.params.sessionId);
    res.json(result);
  } catch (error) {
    log?.error("Error compacting session:", { error, sessionId: req.params.sessionId });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:sessionId/messages", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  log?.info("[Route] POST /:sessionId/messages called", { sessionId: req.params.sessionId, body: req.body });
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: "Content is required" });
    }
    const message = await sessionService.sendMessage(req.params.sessionId, content);
    res.status(201).json(message);
  } catch (error) {
    console.error("[Route] Error sending message:", error);
    log?.error("Error sending message:", { 
      error: error instanceof Error ? error.message : String(error), 
      stack: error instanceof Error ? error.stack : undefined,
      sessionId: req.params.sessionId 
    });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:sessionId/abort", async (req: RequestWithLogger, res) => {
  const log = req.logger;
  try {
    const result = await sessionService.abortSession(req.params.sessionId);
    res.json(result);
  } catch (error) {
    log?.error("Error aborting session:", { error, sessionId: req.params.sessionId });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:sessionId/events", (req, res) => {
  console.log("[Route] SSE connection requested for session:", req.params.sessionId);
  
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const unsubscribe = sessionService.subscribeToSessionEvents(
    req.params.sessionId,
    (event) => {
      console.log("[Route] Sending SSE event:", event);
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }
  );

  req.on("close", () => {
    console.log("[Route] SSE connection closed");
    unsubscribe();
  });
});

export default router;
