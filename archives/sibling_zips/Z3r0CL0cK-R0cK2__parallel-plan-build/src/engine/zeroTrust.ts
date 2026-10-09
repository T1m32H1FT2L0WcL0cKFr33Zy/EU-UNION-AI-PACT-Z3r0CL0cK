/**
 * Zero-Trust Validator — immune defense against placeholder / fake payloads.
 * Browser port of core/zero_trust_validator.py.
 */

export type Severity = "CLEAN" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

interface Rule {
  pattern: RegExp;
  label: string;
  severity: Exclude<Severity, "CLEAN">;
}

const RULES: Rule[] = [
  { pattern: /\bmock(ed|s)?\b/i, label: "MOCK", severity: "CRITICAL" },
  { pattern: /\bdummy\b/i, label: "DUMMY", severity: "CRITICAL" },
  { pattern: /\bfake\b/i, label: "FAKE", severity: "CRITICAL" },
  { pattern: /\bplaceholder\b/i, label: "PLACEHOLDER", severity: "HIGH" },
  { pattern: /\bto\s?do\b/i, label: "TODO", severity: "HIGH" },
  { pattern: /\bfixme\b/i, label: "FIXME", severity: "HIGH" },
  { pattern: /\blorem ipsum\b/i, label: "LOREM", severity: "MEDIUM" },
  { pattern: /\bsample[_-]?data\b/i, label: "SAMPLE_DATA", severity: "MEDIUM" },
  { pattern: /\bxxx+\b/i, label: "XXX", severity: "LOW" },
  { pattern: /\bfoo\b|\bbar\b|\bbaz\b/i, label: "FOOBAR", severity: "LOW" },
  { pattern: /\bnot implemented\b/i, label: "NOT_IMPLEMENTED", severity: "HIGH" },
];

const ORDER: Severity[] = ["CLEAN", "LOW", "MEDIUM", "HIGH", "CRITICAL"];

export interface Violation {
  label: string;
  severity: Exclude<Severity, "CLEAN">;
  excerpt: string;
}

export interface ValidationResult {
  passed: boolean;
  severity: Severity;
  violations: Violation[];
  checkedChars: number;
}

export function validate(payload: string): ValidationResult {
  const violations: Violation[] = [];
  for (const rule of RULES) {
    const match = rule.pattern.exec(payload);
    if (match) {
      const start = Math.max(0, match.index - 24);
      violations.push({
        label: rule.label,
        severity: rule.severity,
        excerpt: payload.slice(start, match.index + match[0].length + 24).trim(),
      });
    }
  }
  const severity = violations.reduce<Severity>(
    (worst, v) => (ORDER.indexOf(v.severity) > ORDER.indexOf(worst) ? v.severity : worst),
    "CLEAN",
  );
  return {
    passed: severity === "CLEAN" || severity === "LOW",
    severity,
    violations,
    checkedChars: payload.length,
  };
}

export const severityRank = (s: Severity) => ORDER.indexOf(s);
