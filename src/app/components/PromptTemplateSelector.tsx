import { Button, Space, Typography } from "antd";
import { PROMPT_TEMPLATES, type PromptType } from "../utils/promptTemplates";

const { Text } = Typography;

type PromptTemplateSelectorProps = {
  onSelectTemplate: (templateId: PromptType) => void;
  disabled?: boolean;
  disabledReason?: string;
};

export function PromptTemplateSelector({
  onSelectTemplate,
  disabled = false,
  disabledReason,
}: PromptTemplateSelectorProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <Text strong style={{ fontSize: 12, color: "#595959" }}>
          快捷操作
        </Text>
        {disabledReason && (
          <Text type="secondary" style={{ fontSize: 12 }}>
            {disabledReason}
          </Text>
        )}
      </div>
      <Space size={8} wrap>
        {Object.values(PROMPT_TEMPLATES).map((template) => (
          <Button
            key={template.id}
            size="small"
            disabled={disabled}
            onClick={() => onSelectTemplate(template.id)}
          >
            <span style={{ marginRight: 6 }}>{template.icon}</span>
            {template.name}
          </Button>
        ))}
      </Space>
    </div>
  );
}
