## Context

上一轮修复（fix-chat-ui-interaction-issues）完成后，三个遗留问题在用户实际使用中暴露：

1. **工具调用自动展开**：line 327 和 355 的 `setToolCallsCollapsed(false)` 强制展开
2. **输入法回车发送**：Safari 浏览器 compositionend 在 keydown 之前触发
3. **缺少自动滚动**：完全没有 scroll 相关代码

代码文件：`src/app/pages/AIChat.tsx`

## Goals / Non-Goals

**Goals:**
- 移除工具调用自动展开，用户手动控制
- 修复输入法跨浏览器兼容性（Safari 等）
- 添加消息列表自动滚动到底部

**Non-Goals:**
- 不修改后端 API
- 不改变现有 UI 样式
- 不添加新的工具调用功能

## Decisions

### D1: 工具调用状态控制

**选择**：删除 line 327/355 的自动展开代码

**理由**：
- 用户反馈"不要自动展开"
- 默认折叠状态 toolCallsCollapsed = true 已存在
- 用户点击按钮手动展开/收起

### D2: 输入法 composition 状态

**选择**：setTimeout 延迟清除 isComposing

```typescript
// 错误的当前实现
const handleCompositionEnd = () => {
  setIsComposing(false);  // 立即清除 - Safari 会阻止失败
};

// 正确的修复
const handleCompositionEnd = () => {
  setTimeout(() => {
    setIsComposing(false);
  }, 0);  // 延迟到下一个事件循环
};
```

**理由**：
- Safari: compositionend 在 keydown 之前触发
- setTimeout 确保 keydown 事件完成后再清除状态
- Chrome 兼容（compositionend 在 keydown 之后）

### D3: 自动滚动

**选择**：使用 ref + scrollIntoView

```typescript
const messageListRef = useRef<HTMLDivElement>(null);

// 滚动函数
const scrollToBottom = () => {
  messageListRef.current?.lastElementChild?.scrollIntoView({
    behavior: "smooth",
    block: "end"
  });
};
```

**理由**：
- Ant Design 的 Splitter 限制，容器引用需要准确
- scrollIntoView 是标准 API，兼容性好
- smooth 动画提升用户体验

**滚动时机**：
- 新消息添加后
- tool_call / tool_result 事件后

## Risks / Trade-offs

[Risk] setTimeout 可能导致轻微延迟，用户感知
→ [Mitigation] 延迟 0ms 只是跳过当前事件循环，几乎无感知

[Risk] scrollIntoView 在元素未渲染时调用
→ [Mitigation] 使用 useEffect 确保在渲染后滚动

[Risk] 消息列表容器 ref 获取失败
→ [Mitigation] 添加 fallback，直接操作 scrollTop