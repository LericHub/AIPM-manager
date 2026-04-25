import { Request, Response, NextFunction } from "express";
import { v4 as uuidv4 } from "uuid";
import { logger } from "./index.js";

export interface RequestWithLogger extends Request {
  requestId?: string;
  logger?: typeof logger;
}

export function loggingMiddleware(
  req: RequestWithLogger,
  res: Response,
  next: NextFunction
) {
  const requestId = uuidv4();
  req.requestId = requestId;

  const requestLogger = logger.child({ requestId });
  req.logger = requestLogger;

  const start = Date.now();
  requestLogger.info(`Request started: ${req.method} ${req.path}`);

  res.on("finish", () => {
    const duration = Date.now() - start;
    requestLogger.info(`Request completed: ${req.method} ${req.path}`, {
      statusCode: res.statusCode,
      durationMs: duration,
    });
  });

  res.on("close", () => {
    if (!res.writableEnded) {
      const duration = Date.now() - start;
      requestLogger.warn(`Request closed prematurely: ${req.method} ${req.path}`, {
        durationMs: duration,
      });
    }
  });

  next();
}

export function errorLoggingMiddleware(
  err: any,
  req: RequestWithLogger,
  _res: Response,
  next: NextFunction
) {
  const log = req.logger || logger;
  log.error("Unhandled error", {
    error: err.message,
    stack: err.stack,
    method: req.method,
    path: req.path,
  });

  next(err);
}
