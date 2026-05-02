# PRD文档预览功能规划

## 一、用户故事

### 用户故事1：查看项目文件树

**作为用户，我想在右侧面板看到项目的所有文件，这样我可以了解AI生成了哪些文档。**

- 验收标准：
  - 右侧"PRD文档"标签下，左侧显示可展开/收起的文件树
  - 文件树从项目workspace根目录开始遍历
  - 文件夹在前，文件在后，按名称排序
  - 支持文件夹的展开和收起
  - 不同文件类型有不同的图标标识

### 用户故事2：预览和编辑Markdown文档

**作为用户，我想点击文件后能在右侧看到文档内容，并进行编辑，这样我可以查看和修改AI生成的PRD文档。**

- 验收标准：
  - 点击文件树中的.md文件，右侧显示文档内容
  - 使用Markdown编辑器，支持预览和编辑双模式
  - 支持Markdown的全部语法特性（标题、列表、代码块、表格等）
  - 编辑后可保存，保存时直接写入文件系统
  - 支持.html文件的预览（只读）

### 用户故事3：在聊天中看到文件卡片

**作为用户，当AI生成文件时，我想在聊天中看到一个文件卡片，这样我知道AI生成了什么文件并能快速查看。**

- 验收标准：
  - AI生成文件后（触发file_change事件），在聊天中显示特殊的文件卡片
  - 文件卡片显示文件名和AI生成的简短摘要（1-2句话）
  - 文件卡片有明确的视觉样式，区别于普通消息
  - 点击文件卡片，自动切换到PRD文档标签并打开该文件

### 用户故事4：使用快捷按钮生成PRD文档

**作为用户，我想通过一个快捷按钮告诉AI生成PRD文档，这样我不需要手动输入复杂的提示词。**

- 验收标准：
  - 输入框上方有快捷操作工具栏
  - 包含"📄 生成PRD文档"等快捷按钮
  - 点击按钮后，自动注入对应的提示词模板
  - 用户补充需求后按回车发送
  - AI生成文件后，自动切换到PRD预览并打开文件

### 用户故事5：管理文件（删除、下载）

**作为用户，我想对文件进行删除和下载操作，这样我可以管理项目中的文档。**

- 验收标准：
  - 文件树中的文件项有右键菜单或操作按钮
  - 支持删除文件（删除前有确认提示）
  - 支持下载文件到本地

---

## 二、技术选型

| 功能 | 技术选型 | 说明 |
|------|----------|------|
| Markdown编辑器 | `@ant-design/md-editor` | 与Ant Design生态完美契合，功能完善 |
| 文件树组件 | `@ant-design/x`的`FolderTree` | 项目已使用Ant Design X，无需额外依赖 |
| 文件存储 | 项目workspace文件系统 | 直接利用现有结构，skill会约束文件位置 |
| 提示词注入 | 扩展现有线框图模式 | 参考`handleGenerateWireframe`实现通用模板系统 |

---

## 三、架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                        前端层                                 │
├─────────────────────────────────────────────────────────────┤
│  AIChat.tsx (主页面)                                        │
│  ├─ 聊天区域                                                │
│  │  └─ ChatFileCard (文件卡片组件)                           │
│  ├─ 快捷操作工具栏 (PromptTemplateSelector)                  │
│  └─ 右侧预览区                                              │
│     ├─ 标签切换 (wireframe/penpot/prd)                      │
│     └─ PRDPreview组件                                        │
│        ├─ FileTree (文件树)                                 │
│        └─ MDEditor (Markdown编辑器)                          │
│                                                             │
│  promptTemplates.ts (提示词模板系统)                        │
│  api/client.ts (文件API)                                    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                        后端层                                 │
├─────────────────────────────────────────────────────────────┤
│  routes/files.ts (文件路由)                                  │
│  services/file.ts (FileService - 文件系统操作)               │
│  app.ts (挂载路由)                                           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      文件系统层                               │
│  项目 workspacePath (如 ~/AIPM-Workspaces/project-xxx/)     │
└─────────────────────────────────────────────────────────────┘
```

---

## 四、提示词模板系统设计

### 现有模式分析

项目中已有`handleGenerateWireframe`函数，模式是：
1. 用户点击按钮
2. 注入提示词模板到输入框
3. 设置标志位`shouldSetPendingCanvasActionRef = true`
4. 发送消息
5. 收到响应时根据标志位特殊处理

### 扩展成通用系统

```typescript
// src/app/utils/promptTemplates.ts

type PromptType = "prd_generation" | "wireframe_generation" | "code_generation";

interface PromptTemplate {
  id: PromptType;
  name: string;           // 显示给用户的名称
  icon: string;           // 按钮图标
  template: string;       // 提示词模板
  requiresUserInput: boolean;  // 是否需要用户输入
  handlerFlag: string;    // 用于后续处理的标志位
}

// 当前正在执行的操作
let currentOperation: {
  type: PromptType;
  data?: any;
} | null = null;

export function startOperation(type: PromptType, data?: any) { ... }
export function getCurrentOperation() { ... }
export function clearCurrentOperation() { ... }
export function buildPromptWithTemplate(templateId: PromptType, userInput: string): string { ... }
```

### PRD生成提示词模板示例

```
请根据我的需求生成一份完整的PRD文档。
要求：
1. 生成 Markdown 格式的文档
2. 保存到工作区中
3. 同时为这个文件生成一个简短的摘要（1-2句话）
4. 摘要在聊天中展示，完整文档保存到文件
```

---

## 五、PRD文档生成完整流程

```
┌─────────────────────────────────────────────────────────────┐
│  PRD文档生成流程                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. 用户点击"📄 生成PRD"按钮                                │
│  2. 如果输入框为空，提示用户输入需求                         │
│  3. 前端：                                                  │
│     - 注入PRD生成提示词模板                                  │
│     - 设置标志位：currentOperation = { type: "prd_generation" }│
│     - 发送消息                                              │
│                                                             │
│  4. AI处理（受skill约束，文件保存在workspace）              │
│     - 生成PRD文档内容                                        │
│     - 保存文件到workspace                                    │
│     - 发送file_change事件                                    │
│     - 在消息中包含文件摘要                                   │
│                                                             │
│  5. 前端收到事件：                                           │
│     - 检查currentOperation标志                               │
│     - 在聊天中显示文件卡片（包含摘要）                        │
│     - 自动切换到PRD预览模式                                  │
│     - 自动打开刚生成的文件                                   │
│     - 刷新文件树                                             │
│     - 清除标志位                                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 六、后端API设计

### API端点列表

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/projects/:id/files/tree` | 获取文件树 |
| GET | `/api/projects/:id/files/content` | 获取文件内容 |
| PUT | `/api/projects/:id/files/content` | 保存文件内容 |
| DELETE | `/api/projects/:id/files` | 删除文件 |
| GET | `/api/projects/:id/files/download` | 下载文件 |

### FileService核心方法

```typescript
class FileService {
  // 获取文件树
  async getFileTree(projectId: string): Promise<FileNode[]> { ... }

  // 获取文件内容
  async getFileContent(projectId: string, filePath: string): Promise<string> { ... }

  // 保存文件内容
  async saveFile(projectId: string, filePath: string, content: string): Promise<void> { ... }

  // 删除文件
  async deleteFile(projectId: string, filePath: string): Promise<void> { ... }

  // 下载文件
  async downloadFile(projectId: string, filePath: string): Promise<ReadableStream> { ... }
}
```

---

## 七、前端组件结构

### 新增组件

| 组件 | 路径 | 说明 |
|------|------|------|
| FileTree | `src/app/components/FileTree.tsx` | 文件树组件，基于FolderTree |
| PRDPreview | `src/app/components/PRDPreview.tsx` | PRD预览主组件，包含文件树和编辑器 |
| ChatFileCard | `src/app/components/ChatFileCard.tsx` | 聊天中的文件卡片 |
| PromptTemplateSelector | `src/app/components/PromptTemplateSelector.tsx` | 快捷操作工具栏 |

### 修改组件

| 组件 | 说明 |
|------|------|
| AIChat.tsx | 集成PRD预览、处理文件事件、扩展提示词注入 |
| api/client.ts | 新增文件API类型定义 |

---

## 八、关键决策记录

### Decision 1: 文件直接存储在文件系统，不存数据库

**理由**：
- 项目已有workspacePath，文件直接存在那里即可
- skill会约束AI生成的文件必须在workspace内
- 无需额外的数据库表，简化实现

### Decision 2: 文件摘要由AI在生成时同时输出

**实现方式**：通过提示词引导AI："生成文档的同时，请在聊天回复中提供一个1-2句话的简短摘要"

**理由**：避免后端再调用一次AI生成摘要，减少复杂度和延迟

### Decision 3: 只支持.md和.html文件

- `.md` - Markdown文件，可编辑
- `.html` - HTML文件，只读预览

其他文件类型显示"不支持预览"提示。

---

## 九、风险与权衡

| 风险 | 应对措施 |
|------|----------|
| 大文件性能问题 | 限制单个文件预览大小，超大文件提示"文件过大" |
| 文件名特殊字符 | 前后端都做好路径处理，使用path.join等安全拼接方式 |
| 并发编辑冲突 | 当前单用户场景，暂不处理；未来如需多用户再考虑锁机制 |
| 文件树更新时机 | 每次file_change事件时刷新，用户体验更好 |

---

## 十、实施阶段规划（详细任务列表）

---

### Phase 1: 后端文件管理API

#### 任务 1.1：创建FileService类

**文件位置**：`src/server/src/services/file.ts`

**任务说明**：创建一个专门负责文件操作的服务类，封装所有文件系统相关的功能。

**实现逻辑**：
1. 先看一下现有的`project.ts`或`opencode.ts`怎么写的，保持代码风格一致
2. 创建`FileService`类
3. 实现`getFileTree(projectId)`方法：
   - 先从数据库拿到这个项目的`workspacePath`（可以参考project.ts里怎么拿项目的）
   - 递归遍历这个目录，用Node.js的`fs`模块
   - 把文件和文件夹整理成树形结构，文件夹在前，文件在后，按名称排序
   - 返回给前端的格式大概是：`{ key: "docs/prd.md", title: "prd.md", isLeaf: true }`
4. 实现`getFileContent(projectId, filePath)`方法：
   - 拿到workspacePath，和filePath拼起来，注意用`path.join`防止路径问题
   - 读取文件内容，返回字符串
5. 实现`saveFile(projectId, filePath, content)`方法：
   - 拼接路径，先确保目录存在（用`fs.mkdir`的`recursive: true`选项）
   - 把content写进去
6. 实现`deleteFile(projectId, filePath)`方法：
   - 拼接路径，删除文件
7. 实现`downloadFile(projectId, filePath)`方法：
   - 返回文件流，供下载用

**依赖**：需要导入`fs/promises`、`path`、`db`等模块

---

#### 任务 1.2：创建文件路由

**文件位置**：`src/server/src/routes/files.ts`

**任务说明**：创建Express路由，定义所有文件管理的API端点。

**实现逻辑**：
1. 参考现有的`projects.ts`或`sessions.ts`的写法
2. 导入`FileService`
3. 定义5个API端点：
   - `GET /:projectId/tree` → 调用`fileService.getFileTree`
   - `GET /:projectId/content` → 从query里拿path，调用`getFileContent`
   - `PUT /:projectId/content` → 从body里拿path和content，调用`saveFile`
   - `DELETE /:projectId` → 从query里拿path，调用`deleteFile`
   - `GET /:projectId/download` → 从query里拿path，调用`downloadFile`，返回文件流
4. 每个端点都加错误处理，try-catch包起来，出错返回500和错误信息

---

#### 任务 1.3：挂载文件路由

**文件位置**：`src/server/src/app.ts`

**任务说明**：把文件路由挂载到主app上。

**实现逻辑**：
1. 导入files路由：`import filesRouter from "./routes/files.js";`
2. 在其他路由挂载的地方，加上：`app.use("/api/projects/:projectId/files", filesRouter);`
   - 注意这里的参数名要和路由里一致

---

#### 任务 1.4：添加类型定义

**文件位置**：`src/server/src/types/index.ts`

**任务说明**：新增文件相关的TypeScript类型。

**实现逻辑**：
1. 添加`FileNode`接口：
   ```typescript
   export interface FileNode {
     key: string;
     title: string;
     isLeaf: boolean;
     children?: FileNode[];
   }
   ```

---

### Phase 2: 前端基础设施

#### 任务 2.1：安装新依赖

**任务说明**：安装需要的npm包。

**实现逻辑**：
1. 运行：`npm install @ant-design/md-editor`
2. 确认一下`@ant-design/x`已经装了，FolderTree组件在里面

---

#### 任务 2.2：前端API集成

**文件位置**：`src/app/api/client.ts`

**任务说明**：在现有的API客户端里加上文件管理相关的类型和函数。

**实现逻辑**：
1. 添加FileNode接口（保持和后端一致）
2. 添加文件API的函数：
   ```typescript
   export const api = {
     // ... 现有的api
     files: {
       getTree: (projectId: string) => fetchAPI<FileNode[]>(`/projects/${projectId}/files/tree`),
       getContent: (projectId: string, filePath: string) => 
         fetchAPI<{ content: string }>(`/projects/${projectId}/files/content?path=${encodeURIComponent(filePath)}`),
       saveContent: (projectId: string, filePath: string, content: string) =>
         fetchAPI(`/projects/${projectId}/files/content`, {
           method: "PUT",
           body: JSON.stringify({ path: filePath, content })
         }),
       delete: (projectId: string, filePath: string) =>
         fetchAPI(`/projects/${projectId}/files?path=${encodeURIComponent(filePath)}`, {
           method: "DELETE"
         }),
       download: (projectId: string, filePath: string) => {
         // 直接window.open或者创建a标签下载
         window.open(`${API_BASE}/projects/${projectId}/files/download?path=${encodeURIComponent(filePath)}`);
       }
     }
   };
   ```

---

#### 任务 2.3：创建提示词模板系统

**文件位置**：`src/app/utils/promptTemplates.ts`

**任务说明**：把现有的线框图提示词模式扩展成通用的提示词模板系统。

**实现逻辑**：
1. 先看一下现有的`wireframePrompts.ts`怎么写的
2. 定义PromptTemplate接口
3. 定义PROMPT_TEMPLATES对象，把线框图和PRD生成都放进去
4. 实现currentOperation的管理函数：startOperation、getCurrentOperation、clearCurrentOperation
5. 实现buildPromptWithTemplate函数，把模板和用户输入拼起来
6. 把wireframePrompts.ts里的内容迁移过来，保持兼容

**提示词模板示例**：
```typescript
prd_generation: {
  id: "prd_generation",
  name: "生成PRD文档",
  icon: "📄",
  template: `请根据我的需求生成一份完整的PRD文档。
要求：
1. 生成 Markdown 格式的文档
2. 保存到工作区中
3. 同时为这个文件生成一个简短的摘要（1-2句话）
4. 摘要在聊天中展示，完整文档保存到文件`,
  requiresUserInput: true,
  handlerFlag: "prd_generation"
}
```

---

### Phase 3: 前端组件开发

#### 任务 3.1：创建FileTree组件

**文件位置**：`src/app/components/FileTree.tsx`

**任务说明**：用@ant-design/x的FolderTree组件，封装成我们的文件树。

**实现逻辑**：
1. 导入FolderTree、useState、useEffect等
2. 接收props：
   - projectId: string
   - selectedFile: string | null
   - onSelectFile: (filePath: string) => void
   - onRefresh: () => void
3. 组件内部：
   - state：fileTree（文件树数据）、expandedKeys（展开的节点）
   - useEffect：加载项目时调用api.files.getTree获取文件树
   - 用FolderTree组件，把fileTree传进去
   - 处理onSelect事件，调用onSelectFile
   - 处理onExpand事件，更新expandedKeys
4. 右键菜单或者操作按钮：
   - 对于文件，显示删除和下载按钮
   - 删除前用antd的Modal.confirm确认一下

---

#### 任务 3.2：创建ChatFileCard组件

**文件位置**：`src/app/components/ChatFileCard.tsx`

**任务说明**：聊天消息里的文件卡片组件。

**实现逻辑**：
1. 接收props：
   - fileName: string
   - summary: string
   - onClick: () => void
2. UI设计：
   - 左边一个文件图标
   - 上面是文件名，下面是摘要
   - 整体可以点击，有hover效果
   - 样式要和普通消息区分开
3. 点击时调用onClick

---

#### 任务 3.3：创建PromptTemplateSelector组件

**文件位置**：`src/app/components/PromptTemplateSelector.tsx`

**任务说明**：快捷操作工具栏，显示提示词模板按钮。

**实现逻辑**：
1. 导入PROMPT_TEMPLATES
2. 接收props：
   - onSelectTemplate: (templateId: PromptType) => void
3. 渲染一排按钮，每个按钮是一个模板的icon+name
4. 点击按钮时调用onSelectTemplate

---

#### 任务 3.4：创建PRDPreview组件

**文件位置**：`src/app/components/PRDPreview.tsx`

**任务说明**：PRD文档预览主组件，左边文件树，右边编辑器。

**实现逻辑**：
1. 导入FileTree、@ant-design/md-editor、useState、useEffect等
2. 接收props：
   - projectId: string
   - initialFile?: string （可选，初始打开的文件）
3. state：
   - currentFile: string | null
   - fileContent: string
   - isDirty: boolean （是否有未保存的修改）
4. 左边放FileTree组件
5. 右边：
   - 如果currentFile是.md：显示@ant-design/md-editor
   - 如果是.html：显示一个iframe或者dangerouslySetInnerHTML
   - 其他：显示"不支持预览"
6. 编辑器的onChange事件：更新fileContent，设置isDirty=true
7. 保存按钮：调用api.files.saveContent，保存后设置isDirty=false
8. useEffect监听initialFile变化，如果有就自动打开

---

### Phase 4: AIChat页面集成

#### 任务 4.1：AIChat状态管理

**文件位置**：`src/app/pages/AIChat.tsx`

**任务说明**：添加PRD预览相关的状态。

**实现逻辑**：
1. 添加previewMode状态：`type PreviewMode = "wireframe" | "penpot" | "prd"`
2. 添加相关state：
   - currentPrdFile: string | null
3. 把ChatMessage类型扩展一下，可能需要区分文件卡片消息

---

#### 任务 4.2：右侧预览区标签切换

**文件位置**：`src/app/pages/AIChat.tsx`

**任务说明**：在现有的"线框图"和"Penpot"标签基础上，加上"PRD文档"。

**实现逻辑**：
1. 找到现在渲染预览区的地方
2. 添加标签切换的UI，三个按钮：线框图、Penpot、PRD文档
3. 根据previewMode渲染不同内容：
   - wireframe → 原来的线框图编辑器
   - penpot → 原来的Penpot iframe
   - prd → PRDPreview组件

---

#### 任务 4.3：处理file_change事件

**文件位置**：`src/app/pages/AIChat.tsx`

**任务说明**：监听AI的file_change事件，显示文件卡片。

**实现逻辑**：
1. 找到subscribeToEvents的地方，看怎么处理其他事件的
2. 添加对file_change事件的处理：
   - 拿到文件名和路径
   - 把这条消息标记为文件卡片类型
   - 如果有currentOperation是prd_generation：
     - 自动把previewMode设为"prd"
     - 自动把currentPrdFile设为新生成的文件路径
     - 调用api.files.getTree刷新文件树
     - clearCurrentOperation
3. 记得把文件名和摘要存到消息里，供ChatFileCard用

---

#### 任务 4.4：聊天消息渲染 - 显示文件卡片

**文件位置**：`src/app/pages/AIChat.tsx`

**任务说明**：在渲染聊天消息的地方，判断是不是文件卡片，如果是就用ChatFileCard组件。

**实现逻辑**：
1. 找到渲染messages.map的地方
2. 加一个判断：如果这条消息是文件卡片类型，就渲染ChatFileCard
3. ChatFileCard的onClick事件里：
   - 设置previewMode为"prd"
   - 设置currentPrdFile为文件路径

---

#### 任务 4.5：集成提示词模板系统

**文件位置**：`src/app/pages/AIChat.tsx`

**任务说明**：把快捷操作工具栏加进去，连接到提示词模板系统。

**实现逻辑**：
1. 在输入框上方添加PromptTemplateSelector组件
2. 实现onSelectTemplate处理函数：
   - 拿到模板
   - 如果requiresUserInput，检查输入框有没有内容，没有就提示用户
   - 用buildPromptWithTemplate把模板和输入框内容拼起来
   - 调用startOperation设置标志位
   - 调用handleSend发送消息
3. 找到处理消息完成的地方（原来的线框图处理逻辑）：
   - 检查getCurrentOperation()
   - 根据handlerFlag做对应的处理（比如prd_generation就等待file_change）
   - 处理完记得clearCurrentOperation
4. 把原来的handleGenerateWireframe逻辑迁移过来，用新的模板系统

---

### Phase 5: 测试和优化

#### 任务 5.1：测试文件树功能

- 测试文件树能正常加载
- 测试文件夹展开收起
- 测试按名称排序

#### 任务 5.2：测试Markdown编辑和保存

- 测试打开.md文件
- 测试编辑内容
- 测试保存功能
- 测试刷新后内容还在

#### 任务 5.3：测试文件卡片功能

- 测试AI生成文件后显示文件卡片
- 测试点击文件卡片能打开预览
- 测试摘要显示正确

#### 任务 5.4：测试快捷按钮生成PRD

- 测试点击"生成PRD文档"按钮
- 测试提示词注入正确
- 测试AI生成后自动切换到PRD预览

#### 任务 5.5：测试文件删除和下载

- 测试删除文件（确认提示）
- 测试下载文件

#### 任务 5.6：UI/UX优化

- 调整样式，让界面更美观
- 添加loading状态
- 优化错误提示

---

## 总体开发顺序建议

建议按顺序来：
1. 先做Phase 1后端API，能跑通获取文件树和读取文件
2. 再做Phase 2前端基础设施
3. 然后做Phase 3的FileTree和PRDPreview组件，先能看文件
4. 接着做Phase 4的file_change处理和文件卡片显示
5. 最后做提示词模板系统和其他组件

这样可以分步验证，每一步都能看到效果。

