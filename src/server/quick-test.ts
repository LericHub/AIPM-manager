#!/usr/bin/env tsx
import app from "./src/app.js";

const PORT = 3001;

console.log("🧪 启动 BFF 服务器进行快速测试...");

const server = app.listen(PORT, async () => {
  console.log(`✅ BFF server running on http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
  console.log("");
  console.log("📋 测试端点:");
  console.log("   - GET /");
  console.log("   - GET /health");
  console.log("   - GET /api/projects");
  console.log("");
  console.log("服务器正在运行，按 Ctrl+C 停止");
});

// 优雅关闭
process.on("SIGINT", () => {
  console.log("\n🛑 正在关闭服务器...");
  server.close(() => {
    console.log("✅ 服务器已关闭");
    process.exit(0);
  });
});
