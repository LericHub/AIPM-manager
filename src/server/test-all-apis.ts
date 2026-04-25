#!/usr/bin/env tsx
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface TestResult {
  timestamp: string;
  testName: string;
  endpoint: string;
  method: string;
  request: any;
  response: any;
  statusCode: number;
  success: boolean;
  duration: number;
}

class APITester {
  private baseUrl = 'http://localhost:3001';
  private results: TestResult[] = [];
  private logFile: string;
  private projectId: string | null = null;
  private sessionId: string | null = null;

  constructor() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    this.logFile = path.join(__dirname, `full-api-test-${timestamp}.json`);
  }

  private log(title: string) {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`🔹 ${title}`);
    console.log(`${'='.repeat(70)}`);
  }

  private async test<T>(
    testName: string,
    method: 'GET' | 'POST',
    endpoint: string,
    data?: any
  ): Promise<T> {
    const startTime = Date.now();
    const url = `${this.baseUrl}${endpoint}`;

    console.log(`\n📝 Test: ${testName}`);
    console.log(`➡️  ${method} ${url}`);
    if (data) console.log('📤 Request:', JSON.stringify(data, null, 2));

    try {
      const response = await axios({ method, url, data, timeout: 15000 });
      const duration = Date.now() - startTime;

      console.log(`✅ Success! Status: ${response.status} (${duration}ms)`);
      console.log('📥 Response:', JSON.stringify(response.data, null, 2));

      this.results.push({
        timestamp: new Date().toISOString(),
        testName,
        endpoint,
        method,
        request: data || null,
        response: response.data,
        statusCode: response.status,
        success: true,
        duration
      });

      return response.data;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      const errorData = error.response?.data || { error: error.message };

      console.log(`❌ Failed! Status: ${error.response?.status || 500} (${duration}ms)`);
      console.log('📥 Error:', JSON.stringify(errorData, null, 2));

      this.results.push({
        timestamp: new Date().toISOString(),
        testName,
        endpoint,
        method,
        request: data || null,
        response: errorData,
        statusCode: error.response?.status || 500,
        success: false,
        duration
      });

      throw error;
    }
  }

  private saveResults() {
    fs.writeFileSync(this.logFile, JSON.stringify(this.results, null, 2));
    console.log(`\n💾 Test results saved to: ${this.logFile}`);
  }

  private printSummary() {
    const passed = this.results.filter(r => r.success).length;
    const total = this.results.length;
    
    console.log(`\n${'='.repeat(70)}`);
    console.log('📊 TEST SUMMARY');
    console.log(`${'='.repeat(70)}`);
    console.log(`Total tests: ${total}`);
    console.log(`Passed:      ${passed} ✅`);
    console.log(`Failed:      ${total - passed} ❌`);
    console.log(`Success rate: ${((passed / total) * 100).toFixed(1)}%`);
    
    console.log('\n📋 Detailed Results:');
    this.results.forEach((result, index) => {
      const status = result.success ? '✅' : '❌';
      console.log(`  ${index + 1}. ${status} ${result.testName} (${result.statusCode})`);
    });
  }

  async runAllTests() {
    this.log('Starting Complete API Test Suite');
    console.log('Base URL:', this.baseUrl);

    try {
      // ===== PROJECTS API =====
      this.log('Testing Projects API');

      await this.test('Health Check', 'GET', '/health');
      
      const projects = await this.test('Get All Projects', 'GET', '/api/projects');
      if (projects && projects.length > 0) {
        this.projectId = projects[0].id;
        console.log(`📌 Using existing project: ${this.projectId}`);
      } else {
        const newProject = await this.test('Create New Project', 'POST', '/api/projects', {
          name: 'Full API Test Project'
        });
        this.projectId = newProject.id;
      }

      await this.test('Get Project by ID', 'GET', `/api/projects/${this.projectId}`);
      
      await this.test('Get Project Sessions', 'GET', `/api/projects/${this.projectId}/sessions`);

      // ===== SESSIONS API =====
      this.log('Testing Sessions API');

      const newSession = await this.test('Create New Session', 'POST', `/api/projects/${this.projectId}/sessions`, {
        name: 'Full API Test Session'
      });
      this.sessionId = newSession.id;

      await this.test('Get Session by ID', 'GET', `/api/sessions/${this.sessionId}`);
      
      await this.test('Get Session Messages', 'GET', `/api/sessions/${this.sessionId}/messages`);

      await this.test('Send Message', 'POST', `/api/sessions/${this.sessionId}/messages`, {
        content: 'Hello from full API test!'
      });

      await this.test('Get Updated Messages', 'GET', `/api/sessions/${this.sessionId}/messages`);

      await this.test('Abort Session', 'POST', `/api/sessions/${this.sessionId}/abort`);

      // ===== ERROR SCENARIOS =====
      this.log('Testing Error Scenarios');

      try {
        await this.test('Error: Create Project without name', 'POST', '/api/projects', {});
      } catch (e) {
        console.log('(Expected error - test passed)');
      }

      try {
        await this.test('Error: Send Empty Message', 'POST', `/api/sessions/${this.sessionId}/messages`, { content: '' });
      } catch (e) {
        console.log('(Expected error - test passed)');
      }

      try {
        await this.test('Error: Get Non-existent Project', 'GET', '/api/projects/nonexistent-12345');
      } catch (e) {
        console.log('(Expected error - test passed)');
      }

      try {
        await this.test('Error: Get Non-existent Session', 'GET', '/api/sessions/nonexistent-12345');
      } catch (e) {
        console.log('(Expected error - test passed)');
      }

      // ===== MORE ENDPOINTS =====
      this.log('Additional Endpoint Tests');

      await this.test('Create Another Project', 'POST', '/api/projects', {
        name: 'Second Test Project'
      });

      const secondSession = await this.test('Create Another Session', 'POST', `/api/projects/${this.projectId}/sessions`, {
        name: 'Second Test Session'
      });

      await this.test('Get Second Session', 'GET', `/api/sessions/${secondSession.id}`);

      await this.test('Send Second Message', 'POST', `/api/sessions/${secondSession.id}/messages`, {
        content: 'Second test message'
      });

      this.log('All Tests Completed!');
      
    } catch (error: any) {
      console.error('\n❌ Test suite encountered an error:', error.message);
    } finally {
      this.saveResults();
      this.printSummary();
    }
  }
}

const tester = new APITester();
tester.runAllTests().catch(console.error);
