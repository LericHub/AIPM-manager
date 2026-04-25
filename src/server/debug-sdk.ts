#!/usr/bin/env tsx
import { createOpencodeClient } from "@opencode-ai/sdk/v2";
import { mkdtemp } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

async function main() {
  console.log("🔍 Debugging SDK...\n");

  const tempDir = await mkdtemp(join(tmpdir(), "opencode-debug-"));
  console.log(`📁 Temp dir: ${tempDir}`);

  const client = createOpencodeClient({ 
    baseUrl: "http://localhost:4096",
    directory: tempDir 
  });

  console.log("\n📞 Calling client.session.create()...");
  const session = await client.session.create({ directory: tempDir });
  console.log("✅ Session create response:", JSON.stringify(session, null, 2));
}

main().catch(console.error);
