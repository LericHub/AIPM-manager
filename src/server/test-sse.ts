#!/usr/bin/env tsx
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import * as http from 'http';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface SSETestLog {
  timestamp: string;
  test: string;
  events: any[];
  success: boolean;
  duration: number;
}

class SSETester {
  private baseUrl = 'http://localhost:3001';
  private logs: SSETestLog[] = [];
  private projectId: string = 'project-1';
  private sessionId: string | null = null;
  private logFile: string;

  constructor() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    this.logFile = path.join(__dirname, `sse-test-log-${timestamp}.json`);
  }

  private log(title: string, message: string = '') {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📡 ${title}`);
    if (message) console.log(message);
    console.log(`${'='.repeat(60)}`);
  }

  private saveLogs() {
    fs.writeFileSync(this.logFile, JSON.stringify(this.logs, null, 2));
    console.log(`\n💾 SSE logs saved to: ${this.logFile}`);
  }

  async getOrCreateSession(): Promise<string> {
    try {
      const response = await axios.get(`${this.baseUrl}/api/projects/${this.projectId}/sessions`);
      if (response.data && response.data.length > 0) {
        return response.data[0].id;
      }
    } catch (e) {
      // Continue to create new session
    }

    const response = await axios.post(`${this.baseUrl}/api/projects/${this.projectId}/sessions`, {
      name: 'SSE Test Session - ' + new Date().toLocaleTimeString()
    });
    return response.data.id;
  }

  async testSSEConnection() {
    this.log('测试 1: SSE 连接建立');
    const startTime = Date.now();
    const events: any[] = [];

    return new Promise<boolean>((resolve) => {
      const url = new URL(`${this.baseUrl}/api/sessions/${this.sessionId}/events`);
      
      const req = http.get(url, (res) => {
        console.log('✅ SSE 连接已建立');
        events.push({ type: 'open', timestamp: new Date().toISOString(), statusCode: res.statusCode });
        
        let buffer = '';
        
        res.on('data', (chunk) => {
          buffer += chunk.toString();
          console.log('📨 收到数据块');
        });
        
        setTimeout(() => {
          req.destroy();
          this.logs.push({
            timestamp: new Date().toISOString(),
            test: 'SSE Connection',
            events,
            success: true,
            duration: Date.now() - startTime
          });
          resolve(true);
        }, 2000);
      });

      req.on('error', (error) => {
        console.log('❌ SSE 连接错误:', error);
        events.push({ type: 'error', timestamp: new Date().toISOString(), error: error.message });
        this.logs.push({
          timestamp: new Date().toISOString(),
          test: 'SSE Connection',
          events,
          success: false,
          duration: Date.now() - startTime
        });
        resolve(false);
      });

      setTimeout(() => {
        req.destroy();
        if (events.length === 0) {
          console.log('⏱️  SSE 连接测试超时');
          this.logs.push({
            timestamp: new Date().toISOString(),
            test: 'SSE Connection',
            events,
            success: false,
            duration: Date.now() - startTime
          });
          resolve(false);
        }
      }, 10000);
    });
  }

  async testSendMessageWithSSE() {
    this.log('测试 2: 发送消息并监听 SSE 事件流');
    const startTime = Date.now();
    const events: any[] = [];
    let success = false;

    return new Promise<boolean>((resolve) => {
      const url = new URL(`${this.baseUrl}/api/sessions/${this.sessionId}/events`);
      const req = http.get(url, (res) => {
        console.log('✅ SSE 连接已建立');
        
        let buffer = '';
        
        res.on('data', (chunk) => {
          buffer += chunk.toString();
          
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6);
              console.log('📨 收到 SSE 消息:', dataStr);
              try {
                const data = JSON.parse(dataStr);
                events.push({ type: 'event', data, timestamp: new Date().toISOString() });
                
                if (data.type === 'status' || data.type === 'content_delta') {
                  success = true;
                  console.log('✅ 收到预期的 SSE 事件类型');
                }
              } catch (e) {
                events.push({ type: 'raw', data: dataStr, timestamp: new Date().toISOString() });
              }
            }
          }
        });

        setTimeout(async () => {
          console.log('📤 现在发送测试消息...');
          try {
            await axios.post(`${this.baseUrl}/api/sessions/${this.sessionId}/messages`, {
              content: 'Hello! This is a test message for SSE'
            });
            console.log('📤 消息已发送');
          } catch (error) {
            console.log('❌ 发送消息失败:', error);
          }
        }, 1000);
      });

      req.on('error', (error) => {
        console.log('❌ SSE 错误:', error);
      });

      setTimeout(() => {
        req.destroy();
        this.logs.push({
          timestamp: new Date().toISOString(),
          test: 'Send Message with SSE',
          events,
          success,
          duration: Date.now() - startTime
        });
        resolve(success);
      }, 10000);
    });
  }

  async testAbort() {
    this.log('测试 3: 中止会话功能');
    const startTime = Date.now();

    try {
      const response = await axios.post(`${this.baseUrl}/api/sessions/${this.sessionId}/abort`);
      console.log('✅ 中止请求成功');
      console.log('📥 响应:', JSON.stringify(response.data, null, 2));
      
      this.logs.push({
        timestamp: new Date().toISOString(),
        test: 'Abort Session',
        events: [{ response: response.data }],
        success: true,
        duration: Date.now() - startTime
      });
      return true;
    } catch (error: any) {
      console.log('❌ 中止请求失败:', error.response?.data || error.message);
      this.logs.push({
        timestamp: new Date().toISOString(),
        test: 'Abort Session',
        events: [{ error: error.response?.data || error.message }],
        success: false,
        duration: Date.now() - startTime
      });
      return false;
    }
  }

  async testCreateNewSession() {
    this.log('测试 4: 创建新会话');
    const startTime = Date.now();

    try {
      const response = await axios.post(`${this.baseUrl}/api/projects/${this.projectId}/sessions`, {
        name: 'New Session - ' + new Date().toLocaleTimeString()
      });
      console.log('✅ 新会话创建成功');
      console.log('📥 响应:', JSON.stringify(response.data, null, 2));
      
      this.logs.push({
        timestamp: new Date().toISOString(),
        test: 'Create New Session',
        events: [{ response: response.data }],
        success: true,
        duration: Date.now() - startTime
      });
      return response.data.id;
    } catch (error: any) {
      console.log('❌ 创建会话失败:', error.response?.data || error.message);
      this.logs.push({
        timestamp: new Date().toISOString(),
        test: 'Create New Session',
        events: [{ error: error.response?.data || error.message }],
        success: false,
        duration: Date.now() - startTime
      });
      return null;
    }
  }

  async testCreateNewProject() {
    this.log('测试 5: 创建新项目');
    const startTime = Date.now();

    try {
      const response = await axios.post(`${this.baseUrl}/api/projects`, {
        name: 'New Test Project - ' + new Date().toLocaleTimeString()
      });
      console.log('✅ 新项目创建成功');
      console.log('📥 响应:', JSON.stringify(response.data, null, 2));
      
      this.logs.push({
        timestamp: new Date().toISOString(),
        test: 'Create New Project',
        events: [{ response: response.data }],
        success: true,
        duration: Date.now() - startTime
      });
      return response.data.id;
    } catch (error: any) {
      console.log('❌ 创建项目失败:', error.response?.data || error.message);
      this.logs.push({
        timestamp: new Date().toISOString(),
        test: 'Create New Project',
        events: [{ error: error.response?.data || error.message }],
        success: false,
        duration: Date.now() - startTime
      });
      return null;
    }
  }

  async runAllTests() {
    this.log('开始 SSE 和其他功能完整测试', 'Base URL: ' + this.baseUrl);

    try {
      // 获取或创建会话
      this.sessionId = await this.getOrCreateSession();
      console.log(`📌 使用会话: ${this.sessionId}`);

      // 测试 1: SSE 连接
      await this.testSSEConnection();

      // 测试 2: 发送消息并监听 SSE
      await this.testSendMessageWithSSE();

      // 测试 3: 中止功能
      await this.testAbort();

      // 测试 4: 创建新会话
      const newSessionId = await this.testCreateNewSession();
      if (newSessionId) {
        console.log(`📌 新会话 ID: ${newSessionId}`);
      }

      // 测试 5: 创建新项目
      const newProjectId = await this.testCreateNewProject();
      if (newProjectId) {
        console.log(`📌 新项目 ID: ${newProjectId}`);
      }

      this.log('测试完成', '所有 SSE 和其他功能测试执行完毕！');

    } catch (error: any) {
      console.error('\n❌ 测试过程中发生错误:', error.message);
    } finally {
      this.saveLogs();
    }
  }
}

// 运行测试
const tester = new SSETester();
tester.runAllTests().catch(console.error);
