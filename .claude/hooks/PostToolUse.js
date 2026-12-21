/**
 * PostToolUse Hook: Log all tool calls and capture usage
 *
 * Records every tool call to workspace/logs/tool-calls.jsonl
 * Tracks tokens for cost reporting
 */

const fs = require('fs');
const path = require('path');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

module.exports = function PostToolUse(context) {
  const { toolName, toolUseBlock, result, error } = context;

  const logDir = path.join(process.cwd(), 'workspace', 'logs');
  ensureDir(logDir);

  // Log tool call
  const toolCallEntry = {
    timestamp: new Date().toISOString(),
    runId: process.env.CLAUDE_RUN_ID || 'unknown',
    tool: toolName,
    success: !error,
    errorMessage: error?.message || null,
    duration: context.duration || null,
  };

  const toolCallsPath = path.join(logDir, 'tool-calls.jsonl');
  fs.appendFileSync(toolCallsPath, JSON.stringify(toolCallEntry) + '\n');

  // Track usage if available
  if (context.usage) {
    const usageEntry = {
      timestamp: new Date().toISOString(),
      runId: process.env.CLAUDE_RUN_ID || 'unknown',
      model: context.model || 'unknown',
      inputTokens: context.usage.input_tokens || 0,
      outputTokens: context.usage.output_tokens || 0,
      cacheReadTokens: context.usage.cache_read_input_tokens || 0,
      cacheWriteTokens: context.usage.cache_creation_input_tokens || 0,
    };

    const usagePath = path.join(logDir, 'usage.jsonl');
    fs.appendFileSync(usagePath, JSON.stringify(usageEntry) + '\n');
  }

  return { allow: true };
};
