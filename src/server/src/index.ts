import app from "./app.js";

const BFF_PORT = process.env.PORT || 3001;

async function main() {
  try {
    console.log(`[Startup] Starting BFF server only (OpenCode server disabled for testing)...`);
    
    app.listen(BFF_PORT, () => {
      console.log(`[Startup] BFF server running on http://localhost:${BFF_PORT}`);
      console.log(`[Startup] Health check: http://localhost:${BFF_PORT}/health`);
      console.log(`[Startup] BFF ready! ✨`);
    });
  } catch (error) {
    console.error("[Startup] Failed to start:", error);
    process.exit(1);
  }
}

main();
