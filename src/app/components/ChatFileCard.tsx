import { Card, Space, Tag, Typography } from "antd";
import { FileTextOutlined, RightOutlined } from "@ant-design/icons";

const { Text, Paragraph } = Typography;

type ChatFileCardProps = {
  fileName: string;
  summary: string;
  onClick: () => void;
};

export function ChatFileCard({ fileName, summary, onClick }: ChatFileCardProps) {
  return (
    <Card
      hoverable
      size="small"
      onClick={onClick}
      styles={{ body: { padding: 14 } }}
      style={{
        width: "100%",
        maxWidth: 360,
        borderRadius: 14,
        borderColor: "#D6E4FF",
        background: "linear-gradient(180deg, #F7FAFF 0%, #FFFFFF 100%)",
        boxShadow: "0 8px 24px rgba(22,119,255,0.08)",
        cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <Space align="start" size={10}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "#E6F4FF",
              color: "#1677FF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <FileTextOutlined />
          </div>

          <div style={{ minWidth: 0 }}>
            <Space size={8} wrap style={{ marginBottom: 2 }}>
              <Text strong style={{ display: "block" }} ellipsis title={fileName}>
                {fileName}
              </Text>
              <Tag color="blue" style={{ marginInlineEnd: 0 }}>
                PRD
              </Tag>
            </Space>
            <Paragraph
              style={{ margin: "6px 0 0", color: "#595959", fontSize: 13 }}
              ellipsis={{ rows: 3, expandable: false }}
            >
              {summary}
            </Paragraph>
            <Text type="secondary" style={{ fontSize: 12 }}>
              点击打开文档预览
            </Text>
          </div>
        </Space>

        <RightOutlined style={{ color: "#8C8C8C", marginTop: 2, flexShrink: 0 }} />
      </div>
    </Card>
  );
}
