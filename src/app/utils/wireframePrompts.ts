export const WIREFRAME_GENERATION_PROMPT = [
  "请根据我最近一次提出的页面需求，生成一个适用于 tldraw 的线框图 JSON。",
  "要求：",
  "1. 只返回 JSON，不要 markdown 代码块，不要解释。",
  "2. 使用基础线框图元素，优先表达页面结构与层级。",
  "3. 适配移动端页面，画布按 375x812 组织。",
  "4. 结果必须是 store snapshot 格式，包含 schema 与 store 字段。",
  "5. 页面元素只使用矩形、文本、箭头、分割线等基础表达，不要使用复杂素材。",
].join("\n");

export const WIREFRAME_ANALYSIS_PROMPT_PREFIX = [
  "请分析下面的 tldraw 线框图 JSON，并返回结构化结果。",
  "只返回 JSON，不要 markdown 代码块，不要解释。",
  "返回格式：",
  '{"page_title":"","elements":[{"type":"","description":"","position":{"x":0,"y":0,"width":0,"height":0}}],"layout_summary":""}',
].join("\n");

export function buildWireframeGenerationMessage() {
  return WIREFRAME_GENERATION_PROMPT;
}

export function buildWireframeAnalysisMessage(snapshotJson: string) {
  return `${WIREFRAME_ANALYSIS_PROMPT_PREFIX}\n\n线框图 JSON:\n${snapshotJson}`;
}

export function parseFirstJsonBlock(content: string) {
  const trimmed = content.trim();

  if (!trimmed) {
    throw new Error("AI 未返回内容");
  }

  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch?.[1]?.trim() ?? trimmed;

  try {
    return JSON.parse(candidate) as Record<string, unknown>;
  } catch {
    const extracted = extractFirstJsonObject(candidate);
    return JSON.parse(extracted) as Record<string, unknown>;
  }
}

export function normalizeWireframeSnapshot(
  value: unknown,
  fallbackSnapshot?: { schema: Record<string, unknown>; store: Record<string, unknown> },
) {
  if (!value || typeof value !== "object") {
    throw new Error("AI 返回的线框图不是对象");
  }

  const candidate = value as { schema?: unknown; store?: unknown };
  if (!candidate.store || typeof candidate.store !== "object" || Array.isArray(candidate.store)) {
    throw new Error("AI 返回的线框图缺少有效的 store 字段");
  }

  if (fallbackSnapshot) {
    return mergeIntoFallbackSnapshot(
      candidate.store as Record<string, unknown>,
      fallbackSnapshot,
    );
  }

  const schema =
    candidate.schema && typeof candidate.schema === "object" && !Array.isArray(candidate.schema)
      ? (candidate.schema as Record<string, unknown>)
      : null;

  if (!schema) {
    throw new Error("AI 返回的线框图缺少有效的 schema 字段");
  }

  return {
    schema,
    store: candidate.store as Record<string, unknown>,
  };
}

function mergeIntoFallbackSnapshot(
  incomingStore: Record<string, unknown>,
  fallbackSnapshot: { schema: Record<string, unknown>; store: Record<string, unknown> },
) {
  const fallbackStore = { ...fallbackSnapshot.store };
  const currentPage = Object.values(fallbackStore).find(
    (record) =>
      record &&
      typeof record === "object" &&
      (record as { typeName?: string }).typeName === "page",
  ) as { id?: string; name?: string } | undefined;

  if (!currentPage?.id) {
    throw new Error("当前画布缺少可用页面");
  }

  for (const [recordId, record] of Object.entries(fallbackStore)) {
    if (
      record &&
      typeof record === "object" &&
      (record as { typeName?: string }).typeName === "shape"
    ) {
      delete fallbackStore[recordId];
    }
  }

  const incomingPage = Object.values(incomingStore).find(
    (record) =>
      record &&
      typeof record === "object" &&
      (record as { typeName?: string }).typeName === "page",
  ) as { name?: string } | undefined;

  if (incomingPage?.name) {
    const currentPageRecord = fallbackStore[currentPage.id] as Record<string, unknown> | undefined;
    if (currentPageRecord) {
      fallbackStore[currentPage.id] = {
        ...currentPageRecord,
        name: incomingPage.name,
      };
    }
  }

  let shapeCount = 0;
  for (const [recordId, record] of Object.entries(incomingStore)) {
    if (!record || typeof record !== "object") {
      continue;
    }

    const typedRecord = record as Record<string, unknown> & { typeName?: string };
    if (typedRecord.typeName !== "shape") {
      continue;
    }

    shapeCount += 1;
    fallbackStore[recordId] = {
      ...typedRecord,
      parentId: currentPage.id,
    };
  }

  if (shapeCount === 0) {
    throw new Error("AI 返回的线框图中没有可用 shape");
  }

  return {
    schema: fallbackSnapshot.schema,
    store: fallbackStore,
  };
}

function extractFirstJsonObject(content: string) {
  let startIndex = -1;
  let depth = 0;
  let inString = false;
  let isEscaped = false;

  for (let index = 0; index < content.length; index += 1) {
    const char = content[index];

    if (startIndex === -1) {
      if (char === "{") {
        startIndex = index;
        depth = 1;
      }
      continue;
    }

    if (inString) {
      if (isEscaped) {
        isEscaped = false;
        continue;
      }

      if (char === "\\") {
        isEscaped = true;
        continue;
      }

      if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === "{") {
      depth += 1;
      continue;
    }

    if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return content.slice(startIndex, index + 1);
      }
    }
  }

  throw new Error("未找到可解析的 JSON 对象");
}
