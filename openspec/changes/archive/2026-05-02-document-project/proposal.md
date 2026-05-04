## Why

The project lacks accurate startup instructions, contains accumulated temporary/debug files, and needs structured internal documentation for onboarding and reference. Documentation debt is slowing down development and making it harder for new contributors to get started.

## What Changes

- **README.md**: Update startup instructions to match actual package.json scripts and project structure
- **Temporary files**: Remove debug scripts, test files, empty placeholder files, and OS artifacts (.DS_Store)
- **Internal documentation**: Create structured docs covering architecture, modules, and features for internal team reference

## Capabilities

### New Capabilities
- `project-documentation`: Structured internal documentation covering project overview, architecture, module design, and feature specifications

### Modified Capabilities
- None - this is documentation-only work that doesn't change system behavior

## Impact

**Files to update:**
- `README.md` - startup instructions section

**Files to delete:**
- `vitejs-plugin-react-4.7.0.tgz` - npm cache artifact
- `src/server/aipm-manager-bff@0.1.0` - empty placeholder
- `src/server/tsx` - empty placeholder
- `src/server/test-*.ts` - 6 test files
- `src/server/debug-*.ts` - 2 debug files
- `src/server/verify-opencode.ts` - verification script
- `test-api-endpoints.sh` - test script
- `.DS_Store` files (multiple locations)

**Files to create:**
- `docs/` directory with structured internal documentation
