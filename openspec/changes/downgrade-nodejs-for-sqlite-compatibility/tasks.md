## 1. 准备 Node.js 版本

- [x] 1.1 确认 nvm 已安装（如未安装则安装）
- [x] 1.2 使用 nvm 安装 Node.js v20.14.0
- [x] 1.3 切换到 Node.js v20.14.0 并验证版本

## 2. 配置项目

- [x] 2.1 在项目根目录创建 .nvmrc 文件，内容为 "20.14.0"
- [x] 2.2 更新 README.md，添加 Node.js 版本要求说明

## 3. 重新安装依赖

- [x] 3.1 删除项目根目录的 node_modules 和 package-lock.json
- [x] 3.2 删除 src/server 目录的 node_modules 和 package-lock.json
- [x] 3.3 在项目根目录运行 npm install
- [x] 3.4 在 src/server 目录运行 npm install

## 4. 验证

- [x] 4.1 运行测试脚本验证 SQLite 连接正常
- [x] 4.2 启动后端服务验证 API 正常工作
- [ ] 4.3 启动前端服务验证前端正常工作
