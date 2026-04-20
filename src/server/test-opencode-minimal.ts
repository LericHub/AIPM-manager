#!/usr/bin/env tsx
import { createOpencodeClient } from "@opencode-ai/sdk/v2";
import { mkdtemp } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

async function main() {
  console.log("🧪 OpenCode SDK 最小验证测试\n");

  // 1. 创建临时目录
  const tempDir = await mkdtemp(join(tmpdir(), "opencode-test-"));
  console.log(`📁 临时目录: ${tempDir}`);

  try {
    // 2. 初始化 client（模式 2：假设 OpenCode server 已在运行）
    console.log("\n🔌 初始化 OpenCode client...");
    console.log("   （确保已通过 'opencode' 命令启动 OpenCode server）");
    
    const client = createOpencodeClient({ 
      baseUrl: "http://localhost:4096",
      directory: tempDir 
    });
    console.log("✅ Client 创建成功");

    // 3. 创建 session
    console.log("\n💬 创建 session...");
    const session = await client.session.create({ directory: tempDir });
    console.log(`✅ Session 创建成功: ${session.id}`);

    // 4. 发送 hello 消息
    console.log("\n📤 发送 'hello' 消息...");
    await client.session.prompt({
      sessionID: session.id,
      parts: [{ type: "text", text: "hello" }]
    });
    console.log("✅ 消息发送成功");

    console.log("\n🎉 所有测试通过！SDK 接入成功！");
    console.log(`\n📝 提示：临时目录位于 ${tempDir}`);

  } catch (error) {
    console.error("\n❌ 测试失败:", error);
    console.error("\n💡 提示：请确保 OpenCode server 正在运行");
    console.error("   可以通过运行 'opencode' 命令来启动");
    process.exit(1);
  }
}

main();
