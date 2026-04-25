#!/usr/bin/env tsx
import { openCodeService } from "./src/services/opencode.js";

console.log("🧪 手动测试 OpenCodeService 事件系统");
console.log("=".repeat(60));

const TEST_OC_SESSION_ID = "sdk-session-1776759043041";

// 添加测试监听器
console.log(`\n📥 为 ocSessionId 添加监听器: ${TEST_OC_SESSION_ID}`);
const unsubscribe = openCodeService.subscribeToSession(TEST_OC_SESSION_ID, (event) => {
  console.log("\n✅ 收到事件!", JSON.stringify(event, null, 2));
});

console.log("\n📤 发送测试事件 1: session_updated");
// 我们需要调用 emitEvent，但它是私有的！
// 那我们试试调用 simulateResponse 方法？它也是私有的！
// 那我们试试调用 prompt 方法！

console.log("\n📤 调用 prompt 方法，发送测试消息");
try {
  await openCodeService.prompt(TEST_OC_SESSION_ID, "Hello test message!");
} catch (error) {
  console.error("❌ prompt 错误:", error);
}

// 等待 5 秒
console.log("\n⏰ 等待 5 秒，观察事件...");
await new Promise(resolve => setTimeout(resolve, 5000));

console.log("\n🧹 清理");
unsubscribe();

console.log("\n✅ 测试完成");
