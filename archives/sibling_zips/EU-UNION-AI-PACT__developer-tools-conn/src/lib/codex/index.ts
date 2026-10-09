/**
 * Codex-Orbits-Ethic System - Main Export Index
 * Central export point for all codex system components
 */

// Core engine and types
export * from './orbit-engine';
export * from './codex-validator';
export * from './sample-data';

// Re-export key types for convenience
export type {
  CodexPrinciple,
  OrbitLevel,
  CodexCore,
  License,
  ValidationResult,
  AuditEntry
} from './orbit-engine';

export type {
  ValidatorConfig,
  ComplianceReport
} from './codex-validator';