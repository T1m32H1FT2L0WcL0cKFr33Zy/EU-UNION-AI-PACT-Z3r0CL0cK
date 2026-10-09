/**
 * Shared event bus: overlay terminal lines, news log and the spotlight
 * ring buffer of recent validations. Client-side only, no persistence.
 */

export type LogLevel = "INFO" | "OK" | "WARN" | "CRIT" | "SEAL";

export interface LogLine {
  id: number;
  ts: number;
  level: LogLevel;
  source: string;
  message: string;
}

type Listener = (lines: LogLine[]) => void;

class LogBus {
  private lines: LogLine[] = [];
  private listeners = new Set<Listener>();
  private counter = 0;
  readonly capacity = 400;

  push(level: LogLevel, source: string, message: string): LogLine {
    const line: LogLine = { id: ++this.counter, ts: Date.now(), level, source, message };
    this.lines = [...this.lines.slice(-(this.capacity - 1)), line];
    this.listeners.forEach((l) => l(this.lines));
    return line;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.lines);
    return () => this.listeners.delete(listener);
  }

  snapshot(): LogLine[] {
    return this.lines;
  }

  clear(): void {
    this.lines = [];
    this.listeners.forEach((l) => l(this.lines));
  }
}

export const logBus = new LogBus();
