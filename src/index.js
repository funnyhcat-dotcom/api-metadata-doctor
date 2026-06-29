const CHECKS = [
  { id: 'feature-scope', points: 9, message: 'Explains metadata/custom fields feature.', test: t => /(metadata|custom fields|custom attributes|user-defined fields|key-value|key value)/i.test(t) },
  { id: 'key-limits', points: 9, message: 'Documents key limits and allowed characters.', test: t => /(key length|max keys|maximum keys|allowed characters|character set|regex|namespace|prefix)/i.test(t) },
  { id: 'value-limits', points: 9, message: 'Documents value limits and size.', test: t => /(value length|max value|maximum value|size limit|bytes|KB|string length)/i.test(t) },
  { id: 'types', points: 8, message: 'Explains supported value types.', test: t => /(string|number|boolean|array|object|JSON|null|type)/i.test(t) && /(metadata|custom field|value)/i.test(t) },
  { id: 'nesting', points: 6, message: 'Clarifies nested object/array behavior.', test: t => /(nested|object|array|flat|dot notation|not supported|JSON object)/i.test(t) },
  { id: 'validation-errors', points: 9, message: 'Shows validation errors.', test: t => /(invalid_metadata|invalid_custom_field|400|422|validation error|too_large|unsupported type|bad request)/i.test(t) },
  { id: 'delete-unset', points: 8, message: 'Documents delete/unset/merge semantics.', test: t => /(unset|delete metadata|remove key|set to null|merge|replace|patch|clear)/i.test(t) },
  { id: 'search-indexing', points: 8, message: 'Explains search/filter/indexing behavior.', test: t => /(search|filter|index|indexed|query|not searchable|metadata\[|custom field filter)/i.test(t) },
  { id: 'privacy-security', points: 9, message: 'Covers privacy/security/sensitive data.', test: t => /(PII|personal data|sensitive|secret|password|token|privacy|redact|encrypted|not store)/i.test(t) },
  { id: 'examples', points: 9, message: 'Includes concrete request/response examples.', test: t => /(curl|POST\s+\/|PATCH\s+\/|```json|```http|```bash)/i.test(t) && /(metadata|custom_fields|customFields)/i.test(t) },
  { id: 'webhook-events', points: 5, message: 'Mentions metadata in webhooks/events.', test: t => /(webhook|event|metadata updated|resource.updated|payload)/i.test(t) },
  { id: 'permissions', points: 5, message: 'Mentions permissions/scopes.', test: t => /(permission|scope|role|write metadata|read metadata|RBAC)/i.test(t) },
  { id: 'reserved-keys', points: 5, message: 'Mentions reserved/system keys.', test: t => /(reserved|system key|prefix|namespace|cannot use|internal)/i.test(t) },
  { id: 'migration', points: 3, message: 'Mentions migration/export behavior.', test: t => /(migration|export|import|backfill|bulk update)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditMetadataDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const warnings = buildWarnings(text);
  return {
    score,
    minScore: options.minScore ?? 80,
    passed: score >= (options.minScore ?? 80),
    earned,
    possible,
    checks,
    warnings,
    recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id))
  };
}

function buildWarnings(text) {
  const warnings = [];
  if (/metadata|custom field/i.test(text) && !/(PII|sensitive|secret|privacy|redact)/i.test(text)) warnings.push('Metadata docs should warn against storing sensitive data or secrets.');
  if (/metadata|custom field/i.test(text) && !/(max|limit|length|bytes)/i.test(text)) warnings.push('Metadata docs should publish key/value limits.');
  if (/(search|filter|query)/i.test(text) && !/(indexed|not searchable|index)/i.test(text)) warnings.push('Metadata search docs should explain indexing/searchability.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'feature-scope': 'Explain metadata/custom fields and when to use them.',
    'key-limits': 'Document max keys, key length, allowed characters, and namespaces.',
    'value-limits': 'Document value length/size limits.',
    types: 'Explain supported value types and JSON encoding.',
    nesting: 'Clarify whether nested objects/arrays are supported.',
    'validation-errors': 'Show invalid_metadata errors for key/value/type violations.',
    'delete-unset': 'Document merge/replace/delete/unset/null semantics.',
    'search-indexing': 'Explain whether metadata is searchable/filterable/indexed.',
    'privacy-security': 'Warn not to store PII, secrets, passwords, or tokens.',
    examples: 'Add request/response examples with metadata.',
    'webhook-events': 'Mention whether metadata appears in webhook/event payloads.',
    permissions: 'Explain read/write metadata scopes and roles.',
    'reserved-keys': 'Document reserved/system keys and prefixes.',
    migration: 'Mention import/export/migration/backfill behavior.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-metadata-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
