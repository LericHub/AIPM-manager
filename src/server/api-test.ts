#!/usr/bin/env tsx
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface TestLogEntry {
  timestamp: string;
  endpoint: string;
  method: string;
  request: any;
  response: any;
  status: number;
  duration: number;
}

class APITester {
  private baseUrl = 'http://localhost:3001';
  private logs: TestLogEntry[] = [];
  private projectId: string | null = null;
  private sessionId: string | null = null;
  private logFile: string;

  constructor() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    this.logFile = path.join(__dirname, `api-test-log-${timestamp}.json`);
  }

  private log(title: string, message: string = '') {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📋 ${title}`);
    if (message) console.log(message);
    console.log(`${'='.repeat(60)}`);
  }

  private async request<T>(
    method: 'GET' | 'POST',
    endpoint: string,
    data?: any
  ): Promise<{ data: T; status: number; duration: number }> {
    const startTime = Date.now();
    const url = `${this.baseUrl}${endpoint}`;
    
    console.log(`\n➡️  ${method} ${url}`);
    if (data) console.log('📤 Request:', JSON.stringify(data, null, 2));

    try {
      const response = await axios({ method, url, data, timeout: 30000 });
      const duration = Date.now() - startTime;
      
      console.log(`✅ Status: ${response.status} (${duration}ms)`);
      console.log('📥 Response:', JSON.stringify(response.data, null, 2));

      this.logs.push({
        timestamp: new Date().toISOString(),
        endpoint,
        method,
        request: data || null,
        response: response.data,
        status: response.status,
        duration
      });

      return { data: response.data, status: response.status, duration };
    } catch (error: any) {
      const duration = Date.now() - startTime;
      const errorData = error.response?.data || { error: error.message };
      
      console.log(`❌ Status: ${error.response?.status || 500} (${duration}ms)`);
      console.log('📥 Error:', JSON.stringify(errorData, null, 2));

      this.logs.push({
        timestamp: new Date().toISOString(),
        endpoint,
        method,
        request: data || null,
        response: errorData,
        status: error.response?.status || 500,
        duration
      });

      throw error;
    }
  }

  private saveLogs() {
    fs.writeFileSync(this.logFile, JSON.stringify(this.logs, null, 2));
    console.log(`\n💾 Logs saved to: ${this.logFile}`);
  }

  async runFullTest() {
    this.log('开始完整 API 测试流程', 'Base URL: ' + this.baseUrl);

    try {
      // 1. 健康检查
      this.log('测试 1: 健康检查');
      await this.request('GET', '/health');

      // 2. 获取所有项目
      this.log('测试 2: 获取所有项目');
      const projects = await this.request('GET', '/api/projects');
      
      // 使用第一个项目或创建新项目
      if (projects.data && Array.isArray(projects.data) && projects.data.length > 0) {
        this.projectId = projects.data[0].id;
        console.log(`📌 使用现有项目: ${this.projectId}`);
      } else {
        // 3. 创建新项目
        this.log('测试 3: 创建新项目');
        const newProject = await this.request('POST', '/api/projects', { 
          name: 'API Test Project - ' + new Date().toLocaleTimeString() 
        });
        this.projectId = newProject.data.id;
      }

      // 4. 获取项目详情
      this.log('测试 4: 获取项目详情');
      await this.request('GET', `/api/projects/${this.projectId}`);

      // 5. 获取项目会话列表
      this.log('测试 5: 获取项目会话列表');
      const sessions = await this.request('GET', `/api/projects/${this.projectId}/sessions`);

      // 使用第一个会话或创建新会话
      if (sessions.data && Array.isArray(sessions.data) && sessions.data.length > 0) {
        this.sessionId = sessions.data[0].id;
        console.log(`📌 使用现有会话: ${this.sessionId}`);
      } else {
        // 6. 创建新会话
        this.log('测试 6: 创建新会话');
        const newSession = await this.request('POST', `/api/projects/${this.projectId}/sessions`, {
          name: 'API Test Session - ' + new Date().toLocaleTimeString()
        });
        this.sessionId = newSession.data.id;
      }

      // 7. 获取会话信息
      this.log('测试 7: 获取会话信息');
      await this.request('GET', `/api/sessions/${this.sessionId}`);

      // 8. 获取会话消息列表
      this.log('测试 8: 获取会话消息列表');
      await this.request('GET', `/api/sessions/${this.sessionId}/messages`);

      // 9. 发送消息
      this.log('测试 9: 发送消息');
      await this.request('POST', `/api/sessions/${this.sessionId}/messages`, {
        content: '你好！请帮我介绍一下这个项目'
      });

      // 10. 再次获取消息列表（应该包含新消息）
      this.log('测试 10: 获取更新后的消息列表');
      await this.request('GET', `/api/sessions/${this.sessionId}/messages`);

      // 错误场景测试
      this.log('错误场景测试');

      // 错误1: 创建项目缺少 name
      this.log('错误场景 1: 创建项目缺少 name');
      try {
        await this.request('POST', '/api/projects', {});
      } catch (e) {
        console.log('✅ 预期错误收到');
      }

      // 错误2: 发送空消息
      this.log('错误场景 2: 发送空消息');
      try {
        await this.request('POST', `/api/sessions/${this.sessionId}/messages`, { content: '' });
      } catch (e) {
        console.log('✅ 预期错误收到');
      }

      // 错误3: 访问不存在的项目
      this.log('错误场景 3: 访问不存在的项目');
      try {
        await this.request('GET', '/api/projects/nonexistent-id-12345');
      } catch (e) {
        console.log('✅ 预期错误收到');
      }

      // 错误4: 访问不存在的会话
      this.log('错误场景 4: 访问不存在的会话');
      try {
        await this.request('GET', '/api/sessions/nonexistent-id-12345');
      } catch (e) {
        console.log('✅ 预期错误收到');
      }

      this.log('测试完成', '所有测试执行完毕！');

    } catch (error: any) {
      console.error('\n❌ 测试过程中发生错误:', error.message);
    } finally {
      this.saveLogs();
    }
  }
}

// 运行测试
const tester = new APITester();
tester.runFullTest().catch(console.error);
