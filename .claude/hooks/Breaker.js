/**
 * Breaker Hook: Enforce 3-repair cap per test case
 *
 * Rule 8: Repair only locators and waits (3 repairs per case max).
 * After 3 repairs the breaker trips: mark needs-human and move on.
 *
 * Counter file: workspace/artifacts/automation-engineer/loop-counter/{caseId}.json
 */

const fs = require('fs');
const path = require('path');

function getCounterPath(caseId) {
  const dir = path.join(process.cwd(), 'workspace', 'artifacts', 'automation-engineer', 'loop-counter');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, `${caseId}.json`);
}

function getRepairCount(caseId) {
  const counterPath = getCounterPath(caseId);
  if (!fs.existsSync(counterPath)) {
    return 0;
  }
  try {
    const data = JSON.parse(fs.readFileSync(counterPath, 'utf8'));
    return data.repairs || 0;
  } catch (e) {
    return 0;
  }
}

function incrementRepairCount(caseId) {
  const counterPath = getCounterPath(caseId);
  const count = getRepairCount(caseId);
  const newCount = count + 1;

  fs.writeFileSync(counterPath, JSON.stringify({
    caseId,
    repairs: newCount,
    timestamp: new Date().toISOString(),
  }, null, 2));

  return newCount;
}

module.exports = function Breaker(context) {
  // This hook is typically called by scripts/breaker.js
  // It enforces the 3-repair cap and trips after limit

  const { caseId } = context;
  if (!caseId) return { allow: true };

  const repairs = getRepairCount(caseId);
  const MAX_REPAIRS = 3;

  if (repairs >= MAX_REPAIRS) {
    return {
      allow: false,
      userMessage: `⛔ Breaker tripped for case ${caseId}: ${repairs}/${MAX_REPAIRS} repairs exhausted.\n\nMark as needs-human and move on to next case.`,
    };
  }

  return { allow: true };
};
