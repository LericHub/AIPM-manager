export interface Project {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  nodeCount: number;
  thumbnail: string;
  owner: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Session {
  id: string;
  name: string;
  messages: ChatMessage[];
  createdAt: string;
}

export const mockProjects: Project[] = [
  {
    id: "proj-001",
    name: "电商购物 App",
    description: "移动端电商原型，包含商品列表、购物车、结算流程",
    updatedAt: "2026-04-17 14:32",
    nodeCount: 24,
    thumbnail: "ecommerce",
    owner: "张伟",
  },
  {
    id: "proj-002",
    name: "企业管理后台",
    description: "B端数据管理系统，包含报表看板与权限管理模块",
    updatedAt: "2026-04-16 09:15",
    nodeCount: 48,
    thumbnail: "dashboard",
    owner: "李娜",
  },
  {
    id: "proj-003",
    name: "社交媒体平台",
    description: "面向年轻用户的内容分享与互动平台原型设计",
    updatedAt: "2026-04-15 18:50",
    nodeCount: 36,
    thumbnail: "social",
    owner: "王芳",
  },
  {
    id: "proj-004",
    name: "在线教育平台",
    description: "课程学习与直播互动一体化的教育产品原型",
    updatedAt: "2026-04-14 11:20",
    nodeCount: 31,
    thumbnail: "education",
    owner: "刘洋",
  },
  {
    id: "proj-005",
    name: "智能家居控制",
    description: "IoT 设备统一管理与智能场景配置界面",
    updatedAt: "2026-04-13 16:45",
    nodeCount: 19,
    thumbnail: "iot",
    owner: "陈静",
  },
  {
    id: "proj-006",
    name: "金融理财产品",
    description: "个人资产管理与投资组合展示原型设计",
    updatedAt: "2026-04-12 13:30",
    nodeCount: 27,
    thumbnail: "finance",
    owner: "赵磊",
  },
];

export const mockSessions: Session[] = [
  {
    id: "session-001",
    name: "首页设计迭代",
    createdAt: "2026-04-17",
    messages: [
      {
        id: "msg-1",
        role: "user",
        content: "帮我设计一个电商 App 的首页，需要有 Banner 轮播、分类入口和商品推荐区域。",
        timestamp: "14:20",
      },
      {
        id: "msg-2",
        role: "assistant",
        content:
          "好的！我来为您设计一个现代感强的电商 App 首页。\n\n**页面结构规划：**\n\n1. **顶部导航栏** — 包含搜索框、消息通知与购物车图标\n2. **Banner 轮播区** — 全宽展示活动促销，建议高度 200px，自动轮播间隔 3s\n3. **功能分类入口** — 2行×5列图标网格，支持快速跳转\n4. **限时秒杀模块** — 倒计时 + 横向滚动商品卡片\n5. **猜你喜欢** — 瀑布流商品推荐，无限加载\n\n正在生成原型框架...",
        timestamp: "14:21",
      },
      {
        id: "msg-3",
        role: "user",
        content: "Banner 区域能加上优惠券领取的入口吗？",
        timestamp: "14:25",
      },
      {
        id: "msg-4",
        role: "assistant",
        content:
          "当然可以！我在 Banner 下方增加了一个**优惠券领取条**设计：\n\n- 背景色：渐变橙红色，与 Banner 形成视觉过渡\n- 左侧显示「新人专享券 ¥50」文字\n- 右侧放置「立即领取」按钮，点击展开弹层\n- 支持多张券横向滑动浏览\n\n已更新到预览区，请查看效果 ✨",
        timestamp: "14:26",
      },
    ],
  },
  {
    id: "session-002",
    name: "购物车流程优化",
    createdAt: "2026-04-16",
    messages: [
      {
        id: "msg-5",
        role: "user",
        content: "购物车页面希望支持批量删除和商品规格修改。",
        timestamp: "09:30",
      },
      {
        id: "msg-6",
        role: "assistant",
        content:
          "明白！我将为购物车页面增加以下交互设计：\n\n**批量操作：**\n- 顶部新增「管理」按钮，点击进入多选模式\n- 每个商品卡片左侧显示复选框\n- 底部操作栏变为「删除选中」和「移入收藏」\n\n**规格修改：**\n- 商品规格文字区域设为可点击\n- 点击后底部弹出规格选择面板（Bottom Sheet）\n- 支持颜色、尺码等多维度选择\n\n正在更新原型...",
        timestamp: "09:31",
      },
    ],
  },
  {
    id: "session-003",
    name: "支付页面设计",
    createdAt: "2026-04-15",
    messages: [],
  },
];