# Penpot 自由布局功能探索

## 概述
Penpot 支持三种布局模式：**无布局（自由定位）**、**Flex布局** 和 **Grid布局**。

---

## 1. 无布局（自由定位）
- **默认布局方式**
- 子元素可自由设置 x/y 坐标
- 位置不受父容器控制
- 适合自由组合的画板设计
- **关键特性**：通过设置 `layoutChild.absolute = true`，Flex/Grid 子元素可脱离布局控制实现自由定位

---

## 2. Flex布局
- 行/列方向，自动排列
- **方向属性**：`dir` - row | column | row-reverse | column-reverse
- **间距**：`rowGap`、`columnGap`
- **主轴对齐**：`justifyContent` - start | center | end | stretch | space-between | space-around | space-evenly
- **交叉轴对齐**：`alignItems` - start | center | end | stretch
- **子元素属性**：通过 `layoutChild` 设置 `topMargin`、`rightMargin`、`bottomMargin`、`leftMargin`、`verticalSizing`、`horizontalSizing`

### API示例
```
board.addFlexLayout("row");
board.flex.rowGap = 10;
board.flex.columnGap = 10;
board.flex.justifyContent = "start";
board.flex.alignItems = "start";

// 添加子元素
parent.appendChild(shape);
```

---

## 3. Grid布局
- 栅格系统，二维排列
- **间距**：`rowGap`、`columnGap`
- **子元素定位**：通过 1-based 行/列索引定位

### API示例
```
board.addGridLayout();
board.grid.rowGap = 10;
board.grid.columnGap = 10;

// 添加子元素到第1行第1列
board.grid.appendChild(shape, 1, 1);
```

---

## 关键API总结
| 方法 | 说明 |
|-----|------|
| `board.addFlexLayout(dir)` | 添加Flex布局 |
| `board.addGridLayout()` | 添加Grid布局 |
| `board.flex` / `board.grid` | 访问布局对象 |
| `parent.appendChild(shape)` | 添加子元素 |
| `shape.layoutChild` | 子元素布局属性 |
| `layoutChild.absolute` | 脱离布局控制 |

---

演示画布已创建于 Penpot 项目中，包含三种布局模式的可视化示例。