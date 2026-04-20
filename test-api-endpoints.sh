#!/bin/bash
# AIPM Manager BFF API 测试脚本
# 使用方法：chmod +x test-api-endpoints.sh && ./test-api-endpoints.sh

BASE_URL="http://localhost:3001"

echo "=========================================="
echo "  AIPM Manager BFF API 测试"
echo "=========================================="
echo ""
echo "基础 URL: $BASE_URL"
echo ""
echo "=========================================="
echo ""

# 1. 服务信息
echo "[1] 获取服务信息"
echo "curl $BASE_URL/"
curl "$BASE_URL/"
echo -e "\n"

# 2. 健康检查
echo "[2] 健康检查"
echo "curl $BASE_URL/health"
curl "$BASE_URL/health"
echo -e "\n"

# 3. 创建项目
echo "[3] 创建新项目"
echo "curl -X POST $BASE_URL/api/projects \\"
echo "  -H \"Content-Type: application/json\" \\"
echo "  -d '{\"name\": \"My Test Project\"}'"
PROJECT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/projects" \
  -H "Content-Type: application/json" \
  -d '{"name": "My Test Project"}')
echo "$PROJECT_RESPONSE"
echo -e "\n"

# 提取项目 ID（简单提取，实际使用时可能需要更好的 JSON 解析）
PROJECT_ID=$(echo "$PROJECT_RESPONSE" | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
if [ -n "$PROJECT_ID" ]; then
  echo "获取到的项目 ID: $PROJECT_ID"
  echo -e "\n"

  # 4. 获取所有项目
  echo "[4] 获取所有项目"
  echo "curl $BASE_URL/api/projects"
  curl "$BASE_URL/api/projects"
  echo -e "\n"

  # 5. 获取单个项目
  echo "[5] 获取单个项目详情"
  echo "curl $BASE_URL/api/projects/$PROJECT_ID"
  curl "$BASE_URL/api/projects/$PROJECT_ID"
  echo -e "\n"

  # 6. 为项目创建会话
  echo "[6] 为项目创建新会话"
  echo "curl -X POST $BASE_URL/api/projects/$PROJECT_ID/sessions \\"
  echo "  -H \"Content-Type: application/json\" \\"
  echo "  -d '{\"name\": \"Design Session 1\"}'"
  SESSION_RESPONSE=$(curl -s -X POST "$BASE_URL/api/projects/$PROJECT_ID/sessions" \
    -H "Content-Type: application/json" \
    -d '{"name": "Design Session 1"}')
  echo "$SESSION_RESPONSE"
  echo -e "\n"

  # 提取会话 ID
  SESSION_ID=$(echo "$SESSION_RESPONSE" | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
  if [ -n "$SESSION_ID" ]; then
    echo "获取到的会话 ID: $SESSION_ID"
    echo -e "\n"

    # 7. 获取项目的会话列表
    echo "[7] 获取项目的会话列表"
    echo "curl $BASE_URL/api/projects/$PROJECT_ID/sessions"
    curl "$BASE_URL/api/projects/$PROJECT_ID/sessions"
    echo -e "\n"

    # 8. 获取会话详情
    echo "[8] 获取会话详情"
    echo "curl $BASE_URL/api/sessions/$SESSION_ID"
    curl "$BASE_URL/api/sessions/$SESSION_ID"
    echo -e "\n"

    # 9. 获取会话消息
    echo "[9] 获取会话消息历史"
    echo "curl $BASE_URL/api/sessions/$SESSION_ID/messages"
    curl "$BASE_URL/api/sessions/$SESSION_ID/messages"
    echo -e "\n"

    # 10. 发送消息
    echo "[10] 发送消息到会话"
    echo "curl -X POST $BASE_URL/api/sessions/$SESSION_ID/messages \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -d '{\"content\": \"hello\"}'"
    curl -X POST "$BASE_URL/api/sessions/$SESSION_ID/messages" \
      -H "Content-Type: application/json" \
      -d '{"content": "hello"}'
    echo -e "\n"

    # 11. 停止执行（可选）
    echo "[11] 停止执行（可选）"
    echo "curl -X POST $BASE_URL/api/sessions/$SESSION_ID/abort"
    echo "注意：这个命令会停止正在运行的执行，测试时可以根据需要运行"
    echo -e "\n"

    # 12. SSE 事件流
    echo "[12] SSE 事件流（需要保持连接打开）"
    echo "curl -N $BASE_URL/api/sessions/$SESSION_ID/events"
    echo "提示：使用单独的终端运行此命令来监听事件流"
    echo -e "\n"
  fi
fi

echo "=========================================="
echo "  测试完成！"
echo "=========================================="
echo ""
echo "单独的 curl 命令参考："
echo ""
