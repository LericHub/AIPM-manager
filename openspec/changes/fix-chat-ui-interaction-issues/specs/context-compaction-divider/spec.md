## ADDED Requirements

### Requirement: 压缩上下文后显示分隔符
When the user initiates context compaction, a visual divider SHALL be inserted into the message list to indicate the compression boundary.

#### Scenario: User clicks compress context button
- **WHEN** user clicks "压缩上下文" button
- **AND** compaction succeeds
- **THEN** a system message WITH divider content SHALL be added to message list
- **AND** divider SHALL appear between the user message and compressed history

#### Scenario: System receives context_compaction event
- **WHEN** SSE receives context_compaction event
- **AND** compaction is successful (auto or manual)
- **THEN** a system message WITH divider content SHALL be added to message list
- **AND** divider SHALL appear at the boundary between original and compressed messages

### Requirement: 分隔符内容可读
The divider message SHALL have readable content indicating it is a compaction boundary.

#### Scenario: Divider displays correctly
- **WHEN** divider is rendered
- **THEN** divider content SHALL contain clear indication of compaction
- **AND** content SHALL be distinguishable from user/assistant messages

#### Scenario: Divider visual distinction
- **WHEN** divider is rendered
- **THEN** divider SHALL have distinct background color
- **AND** divider SHALL have centered text alignment
- **AND** divider text SHALL be in muted/gray color