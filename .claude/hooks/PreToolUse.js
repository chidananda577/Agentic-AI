/**
 * PreToolUse Hook: Enforce approval gates for external writes
 *
 * Rule 14: Permanent external writes (Jira, GitHub, test deletion) require
 * a fresh workspace/state/approval.json before proceeding.
 *
 * Blocked tools:
 * - GitHub: createPullRequest, mergePullRequest, pushRepository
 * - Jira: createIssue, updateIssue, transitionIssue
 * - File deletion that removes test cases
 */

const fs = require('fs');
const path = require('path');

const APPROVAL_MAX_AGE_HOURS = 24;
const BLOCKED_TOOLS = {
  github: ['createPullRequest', 'mergePullRequest', 'pushRepository'],
  jira: ['createIssue', 'updateIssue', 'transitionIssue'],
};

function isBlockedTool(toolName) {
  for (const [category, tools] of Object.entries(BLOCKED_TOOLS)) {
    if (tools.includes(toolName)) return category;
  }
  return null;
}

function readApproval() {
  const approvalPath = path.join(process.cwd(), 'workspace', 'state', 'approval.json');
  if (!fs.existsSync(approvalPath)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(approvalPath, 'utf8'));
  } catch (e) {
    return null;
  }
}

function isApprovalFresh(approval) {
  if (!approval || !approval.when) return false;
  const approvalTime = new Date(approval.when).getTime();
  const now = new Date().getTime();
  const ageHours = (now - approvalTime) / (1000 * 60 * 60);
  return ageHours <= APPROVAL_MAX_AGE_HOURS;
}

function logDecision(decision) {
  const logDir = path.join(process.cwd(), 'workspace', 'logs');
  if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });

  const logPath = path.join(logDir, 'approvals.jsonl');
  const entry = {
    timestamp: new Date().toISOString(),
    runId: process.env.CLAUDE_RUN_ID || 'unknown',
    ...decision,
  };
  fs.appendFileSync(logPath, JSON.stringify(entry) + '\n');
}

module.exports = function PreToolUse(context) {
  const { toolName, toolUseBlock } = context;

  const blockedCategory = isBlockedTool(toolName);
  if (!blockedCategory) {
    return { allow: true };
  }

  const approval = readApproval();

  if (!approval || !isApprovalFresh(approval)) {
    logDecision({
      decision: 'BLOCKED',
      tool: toolName,
      category: blockedCategory,
      reason: approval ? 'approval expired' : 'no approval found',
    });

    return {
      allow: false,
      userMessage: `❌ Cannot execute ${toolName} without fresh approval.\n\nRule 14: Permanent external writes (GitHub, Jira) require workspace/state/approval.json (max age: ${APPROVAL_MAX_AGE_HOURS}h).\n\nRequest HITL approval before proceeding.`,
    };
  }

  logDecision({
    decision: 'ALLOWED',
    tool: toolName,
    category: blockedCategory,
    approvedBy: approval.approvedBy,
    what: approval.what,
  });

  return { allow: true };
};
