## Why

当前项目同时使用了多个 UI 组件库（shadcn/ui、MUI Material、TDesign），造成了代码风格不一致和维护成本增加。需要统一使用 TDesign 组件库来实现所有 UI，提升代码一致性和开发效率。

## What Changes

- 将 ProjectList.tsx 中的 shadcn/ui 组件替换为 TDesign 组件
- 将 AIChat.tsx 中的内联样式和自定义组件替换为 TDesign 组件
- 保持原有页面布局和交互逻辑不变
- 删除节点数显示（根据用户要求）

## Capabilities

### New Capabilities

- `tdesign-component-adoption`: 统一使用 TDesign 组件库实现所有 UI

### Modified Capabilities

（无，仅实现层面变更，不改变功能需求）

## Impact

- **前端代码**: ProjectList.tsx 和 AIChat.tsx
- **依赖**: 保留 tdesign-react，移除对其他 UI 组件库的直接依赖
- **用户体验**: 保持原有交互逻辑，仅更换 UI 组件实现
