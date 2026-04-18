---
name: paper-mcp
description: Professional design tool for creating and editing UI designs with real-time canvas rendering
compatibility: opencode
---

## What I do

This skill provides tools to interact with Paper design canvas via MCP. Use it when you need to:
- Create and edit UI designs directly on the canvas
- Explore existing design structures and layers
- Generate JSX code from designs
- Take screenshots for quality reviews
- Manage artboards and design elements

## Paper MCP Tools

### Canvas Exploration
- `paper_get_basic_info` - Get file structure, artboards, and available fonts
- `paper_get_selection` - Get currently selected nodes
- `paper_get_tree_summary` - Get compact hierarchy summary of a node subtree
- `paper_get_children` - Get direct children of a node
- `paper_get_node_info` - Get detailed info about a specific node
- `paper_get_screenshot` - Capture screenshot of a node (default 1x, use 2x for fine details)
- `paper_get_computed_styles` - Get precise CSS styles for nodes

### Design Creation
- `paper_create_artboard` - Create new artboard (default sizes: Desktop 1440x900, Tablet 768x1024, Mobile 390x844)
- `paper_write_html` - Write HTML with inline styles to canvas (use incrementally!)
- `paper_duplicate_nodes` - Efficiently duplicate nodes (saves tokens!)
- `paper_set_text_content` - Update text content of Text nodes
- `paper_update_styles` - Update styles on one or more nodes
- `paper_rename_nodes` - Rename layers in the design
- `paper_delete_nodes` - Delete nodes and their descendants

### Code & Export
- `paper_get_jsx` - Get JSX representation (supports "tailwind" or "inline-styles" formats)
- `paper_get_fill_image` - Extract image data from image fills
- `paper_get_font_family_info` - Check font availability and weights

### Utility
- `paper_get_guide` - Read detailed guides (use "paper-mcp-instructions" first!)
- `paper_finish_working_on_nodes` - MUST call when done to release working indicators

## How to Use

### Critical Workflow Rules

1. **Write incrementally** - Each `paper_write_html` should add ~ONE visual group (header, single row, button bar)
2. **Never batch entire components** - A card with header + 4 rows + footer = 6+ separate calls
3. **Screenshot for reviews** - Take screenshots after meaningful changes and use the Review Checkpoints
4. **Finish when done** - Always call `paper_finish_working_on_nodes`

### Before Creating New Designs

Generate a design brief first:
- Color palette (5-6 hex values with roles)
- Type choices (font, weight, size scale)
- Spacing rhythm (section, group, element gaps)
- One sentence visual direction

### Review Checkpoints (MANDATORY)

After each section, evaluate and fix:
- **Spacing**: Uneven gaps, cramped groups, empty areas
- **Typography**: Text too small, poor line-height, weak hierarchy
- **Contrast**: Low contrast text, elements blending in
- **Alignment**: Elements not sharing vertical/horizontal lanes
- **Clipping**: Content cut off at edges
- **Repetition**: Overly grid-like sameness

### HTML & CSS Rules

- Use **inline styles** only (`style="..."`)
- Use `display: flex` as primary layout mode
- All Google Fonts and local fonts available
- Use `layer-name` attribute to set layer names
- Images use `paper-asset://` protocol for local files
- **DO NOT USE**: `display: grid`, margins, HTML tables, `display: inline`
- Assume `border-box` sizing everywhere

### Layout Best Practices (CRITICAL)

**Always set `flexDirection` explicitly!** This is the #1 cause of layout issues.

- Every container that holds multiple children should have `flexDirection` set
- Use `flexDirection: column` for vertical stacking (most common for sections)
- Use `flexDirection: row` for horizontal arrangement

**Common Layout Patterns:**

```html
<!-- Vertical section (most common) -->
<div style="display: flex; flex-direction: column; gap: 16px;">
  ...
</div>

<!-- Horizontal row -->
<div style="display: flex; flex-direction: row; gap: 12px;">
  ...
</div>

<!-- Sidebar layout -->
<div style="display: flex; flex-direction: row;">
  <div style="width: 200px;">侧边栏</div>
  <div style="flex-grow: 1;">主内容</div>
</div>

<!-- Card grid with wrap -->
<div style="display: flex; flex-wrap: wrap; gap: 12px;">
  ...
</div>
```

**Troubleshooting Layout Issues:**

1. If elements are overlapping sideways - check parent container has `flexDirection: column`
2. If elements are stacked when they should be side-by-side - use `flexDirection: row`
3. Always use `paper_get_tree_summary` to inspect the structure when debugging
4. Use `paper_get_computed_styles` to verify flex properties are applied correctly

**Start Simple:**
- Begin with a small, simple layout first
- Add one section at a time
- Verify each section works before moving on
- If confused, delete and start over with a simpler approach

### Cloning Nodes

Save tokens by cloning instead of rewriting HTML:
```html
<x-paper-clone node-id="A-01" style="..." />
```

### Common Workflows

**1. Explore existing design**
```
paper_get_basic_info()
paper_get_tree_summary({ nodeId: "artboard-id" })
paper_get_screenshot({ nodeId: "artboard-id" })
```

**2. Create new design**
```
1. Generate design brief
2. paper_create_artboard({ name, styles })
3. paper_write_html() in small increments
4. paper_get_screenshot() for review
5. paper_finish_working_on_nodes()
```

**3. Edit existing design**
```
1. paper_get_tree_summary() to understand structure
2. paper_duplicate_nodes() for repeated elements
3. paper_set_text_content() + paper_update_styles()
4. paper_get_screenshot() for review
5. paper_finish_working_on_nodes()
```

**4. Export to code**
```
paper_get_jsx({ nodeId: "artboard-id", format: "tailwind" })
paper_get_computed_styles({ nodeIds: ["node1", "node2"] })
```

## Design Quality Guidelines

### Minimalist Philosophy
- Fewer elements, highly refined ideas
- When in doubt, remove rather than add
- White space is a feature, not wasted space

### Typography
- Use "px" for font sizes
- Prefer "em" for letter spacing
- Use "px" for line height
- Pair heavy display type with light labels
- Maximize contrast between display and body text

### Color
- Build from neutrals first
- One intense color moment > five weak ones
- Prefer timeless palettes over "app-y" trends
- Default to light mode unless requested otherwise
- Body text should never be pure black/gray

### Layout
- Favor asymmetry and scale contrast
- Tighter spacing for related elements, generous for hero content
- For repeated rows: use fixed-width slots for icons/actions, don't rely on gap alone

## Examples

### Basic Layout Example

```javascript
// Step 1: Create artboard
paper_create_artboard({
  name: "Layout Demo",
  styles: { 
    width: "1200px", 
    height: "800px", 
    backgroundColor: "#ffffff" 
  }
})

// Step 2: Add main container (VERTICAL layout!)
paper_write_html({
  targetNodeId: "artboard-id",
  mode: "insert-children",
  html: `
    <div layer-name="MainContainer" style="display: flex; flex-direction: column; padding: 40px; gap: 32px;">
      <div style="font-family: Inter; font-size: 24px; font-weight: 600;">My Layout</div>
    </div>
  `
})

// Step 3: Add horizontal row section
paper_write_html({
  targetNodeId: "main-container-id",
  mode: "insert-children",
  html: `
    <div layer-name="RowSection" style="display: flex; flex-direction: column; gap: 8px;">
      <div style="font-family: Inter; font-size: 14px; color: #64748b;">Horizontal Row</div>
      <div style="display: flex; flex-direction: row; gap: 12px; padding: 16px; background-color: #f1f5f9; border-radius: 8px;">
        <div style="width: 60px; height: 60px; background-color: #3b82f6; border-radius: 8px;"></div>
        <div style="width: 60px; height: 60px; background-color: #60a5fa; border-radius: 8px;"></div>
      </div>
    </div>
  `
})

// Step 4: Finish
paper_finish_working_on_nodes({ nodeIds: ["artboard-id"] })
```

### Complete Workflow Example

```javascript
// Get started with canvas
paper_get_basic_info()

// Create desktop artboard
paper_create_artboard({
  name: "Dashboard",
  styles: { width: "1440px", height: "900px", backgroundColor: "#f8fafc" }
})

// Write header incrementally
paper_write_html({
  targetNodeId: "artboard-id",
  mode: "insert-children",
  html: '<div layer-name="Header" style="display: flex; flex-direction: column; padding: 32px; gap: 8px;">...</div>'
})

// Duplicate and modify
paper_duplicate_nodes({ nodes: [{ id: "source-card-id" }] })
paper_set_text_content({ updates: [{ nodeId: "new-text-id", textContent: "New Text" }] })
paper_update_styles({ updates: [{ nodeIds: ["new-id"], styles: { backgroundColor: "#fff" } }] })

// Export code
paper_get_jsx({ nodeId: "artboard-id", format: "tailwind" })

// Always finish!
paper_finish_working_on_nodes({ nodeIds: ["artboard-id"] })
```

## Notes

- Node IDs are for tool use only - don't show to users
- Use layer names or generic terms ("hero section") when referring to elements
- Default artboard sizes: Desktop 1440x900, Tablet 768x1024, Mobile 390x844
- Always call `paper_get_font_family_info` before using a new font family
- For Figma import, call `paper_get_guide({ topic: "figma-import" })`
