#!/usr/bin/env node
import http from 'http';

console.log('🔍 测试 BFF SSE 端点...');
console.log('URL: http://localhost:3001/api/sessions/session-1776759042865/events\n');

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/api/sessions/session-1776759042865/events',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log(`✅ 响应状态码: ${res.statusCode}`);
  console.log(`📋 响应头: ${JSON.stringify(res.headers, null, 2)}`);
  console.log('\n📡 开始接收数据...\n');

  res.on('data', (chunk) => {
    console.log(`📨 收到数据块:\n${chunk.toString()}`);
  });

  res.on('end', () => {
    console.log('\n🏁 响应结束');
  });
});

req.on('error', (error) => {
  console.error(`❌ 请求错误: ${error.message}`);
});

// 30秒后结束测试
setTimeout(() => {
  console.log('\n⏰ 30秒超时，结束测试');
  req.destroy();
  process.exit(0);
}, 30000);

req.end();
