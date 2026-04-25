#!/usr/bin/env tsx
import { createOpencodeClient } from "@opencode-ai/sdk/v2";
import { mkdtemp } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

async function main() {
  console.log("🔍 验证 OpenCode SDK 基本功能\n");

  // 1. 创建临时目录
  const tempDir = await mkdtemp(join(tmpdir(), "opencode-verify-"));
  console.log(`📁 临时目录: ${tempDir}`);

  try {
    // 2. 初始化 client
    console.log("\n🔌 初始化 OpenCode client...");
    const client = createOpencodeClient({ 
      baseUrl: "http://localhost:4096",
      directory: tempDir 
    });
    console.log("✅ Client 创建成功");

    // 3. 列出所有可用的 API
    console.log("\n📋 Client 对象内容:", Object.keys(client));
    if ((client as any).session) {
      console.log("📋 Session API:", Object.keys((client as any).session));
    }
    if ((client as any).event) {
      console.log("📋 Event API:", Object.keys((client as any).event));
    }

    // 4. 创建 session
    console.log("\n💬 创建 session...");
    const session = await (client as any).session.create({ directory: tempDir });
    console.log("✅ Session 创建响应:", JSON.stringify(session, null, 2));

    // 5. 订阅事件
    console.log("\n📡 订阅事件...");
    if ((client as any).event?.subscribe) {
      const unsubscribe = (client as any).event.subscribe(
        { directory: tempDir },
        (event: any) => {
          console.log("📨 收到 SDK 事件:", JSON.stringify(event, null, 2));
        }
      );
      console.log("✅ 事件订阅成功");
    } else {
      console.log("⚠️  没有找到 event.subscribe 方法");
    }

    // 6. 发送消息
    console.log("\n📤 发送测试消息...");
    await (client as any).session.prompt({
      sessionID: session.id,
      parts: [{ type: "text", text: "Hello, this is a test message" }]
    });
    console.log("✅ 消息发送成功");

    // 7. 等待一段时间看是否有事件
    console.log("\n⏳ 等待 5 秒看是否有事件...");
    await new Promise(resolve => setTimeout(resolve, 5000));

    console.log("\n🎉 验证完成！");

  } catch (error) {
    console.error("\n❌ 验证失败:", error);
    process.exit(1);
  }
}

main();