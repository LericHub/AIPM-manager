import app from "./app.js";
import { logger } from "./logger/index.js";

const BFF_PORT = process.env.PORT || 3001;

async function main() {
  try {
    logger.info("Starting BFF server only (OpenCode server disabled for testing)...");
    
    app.listen(BFF_PORT, () => {
      logger.info(`BFF server running on http://localhost:${BFF_PORT}`);
      logger.info(`Health check: http://localhost:${BFF_PORT}/health`);
      logger.info("BFF ready! ✨");
    });
  } catch (error) {
    logger.error("Failed to start:", error);
    process.exit(1);
  }
}

main();
