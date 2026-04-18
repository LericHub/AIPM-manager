import { Router } from "express";
import * as sessionService from "../services/session.js";

const router = Router();

router.get("/:sessionId", async (req, res) => {
  try {
    const session = await sessionService.getSession(req.params.sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.json(session);
  } catch (error) {
    console.error("Error getting session:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:sessionId/messages", async (req, res) => {
  try {
    const messages = await sessionService.getSessionMessages(req.params.sessionId);
    res.json(messages);
  } catch (error) {
    console.error("Error getting messages:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:sessionId/messages", async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: "Content is required" });
    }
    const message = await sessionService.sendMessage(req.params.sessionId, content);
    res.status(201).json(message);
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:sessionId/abort", async (req, res) => {
  try {
    const result = await sessionService.abortSession(req.params.sessionId);
    res.json(result);
  } catch (error) {
    console.error("Error aborting session:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:sessionId/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const unsubscribe = sessionService.subscribeToSessionEvents(
    req.params.sessionId,
    (event) => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }
  );

  req.on("close", () => {
    unsubscribe();
  });
});

export default router;
