import winston from "winston";
import { loggerConfig } from "./config.js";

let loggerInstance: winston.Logger | null = null;

export function getLogger(): winston.Logger {
  if (!loggerInstance) {
    loggerInstance = winston.createLogger(loggerConfig);
  }
  return loggerInstance;
}

export const logger = getLogger();
