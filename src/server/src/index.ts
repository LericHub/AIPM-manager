import { spawn } from "child_process";
import app from "./app.js";

const OPENCODE_PORT = 4096;
const BFF_PORT = process.env.PORT || 3001;

let openCodeProcess: ReturnType<typeof spawn> | null = null;

async function checkOpenCodeHealth(): Promise<boolean> {
  try {
    const response = await fetch(`http://localhost:${OPENCODE_PORT}`);
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForOpenCode(maxWaitMs = 30000, intervalMs = 200): Promise<void> {
  const startTime = Date.now();
  console.log(`[Startup] Waiting for OpenCode server on port ${OPENCODE_PORT}...`);

  while (Date.now() - startTime < maxWaitMs) {
    if (await checkOpenCodeHealth()) {
      console.log(`[Startup] OpenCode server is ready!`);
      return;
    }
    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }

  throw new Error(`OpenCode server did not start within ${maxWaitMs}ms`);
}

function startOpenCodeServer(): ReturnType<typeof spawn> {
  console.log(`[Startup] Starting OpenCode server on port ${OPENCODE_PORT}...`);
  
  const process = spawn("opencode", ["serve", "--port", String(OPENCODE_PORT)], {
    stdio: "inherit",
    shell: true,
  });

  process.on("exit", (code) => {
    console.log(`[OpenCode] Process exited with code ${code}`);
    if (code !== 0 && code !== null) {
      console.error(`[OpenCode] Server exited unexpectedly. Shutting down BFF.`);
      process.exit(1);
    }
  });

  return process;
}

function cleanupAndExit(signal: string) {
  console.log(`\n[Shutdown] Received ${signal}, cleaning up...`);
  
  if (openCodeProcess) {
    console.log(`[Shutdown] Killing OpenCode server...`);
    openCodeProcess.kill("SIGTERM");
  }
  
  process.exit(0);
}

async function main() {
  try {
    openCodeProcess = startOpenCodeServer();
    await waitForOpenCode();
    
    app.listen(BFF_PORT, () => {
      console.log(`[Startup] BFF server running on http://localhost:${BFF_PORT}`);
      console.log(`[Startup] Health check: http://localhost:${BFF_PORT}/health`);
      console.log(`[Startup] All services ready! ✨`);
    });
  } catch (error) {
    console.error("[Startup] Failed to start:", error);
    if (openCodeProcess) {
      openCodeProcess.kill();
    }
    process.exit(1);
  }
}

process.on("SIGINT", () => cleanupAndExit("SIGINT"));
process.on("SIGTERM", () => cleanupAndExit("SIGTERM"));

main();
