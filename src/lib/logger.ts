/**
 * Structured JSON logging (free, zero-dependency).
 * Every line is one JSON object: { ts, level, msg, ...fields } so logs can be
 * shipped to any collector later (Loki/CloudWatch/OTLP) without code changes.
 * Set LOG_LEVEL=debug|info|warn|error to filter (default: info, debug in dev).
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

const ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

function threshold(): number {
  const env = (process.env.LOG_LEVEL || "").toLowerCase() as LogLevel;
  if (env in ORDER) return ORDER[env];
  return process.env.NODE_ENV === "production" ? ORDER.info : ORDER.debug;
}

type Fields = Record<string, unknown>;

function emit(level: LogLevel, msg: string, fields?: Fields) {
  if (ORDER[level] < threshold()) return;
  const line = JSON.stringify({ ts: new Date().toISOString(), level, msg, ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  debug: (msg: string, f?: Fields) => emit("debug", msg, f),
  info: (msg: string, f?: Fields) => emit("info", msg, f),
  warn: (msg: string, f?: Fields) => emit("warn", msg, f),
  error: (msg: string, f?: Fields) => emit("error", msg, f),
};

/** Never log secrets: strip sensitive keys before emitting. */
export function safeFields(obj: Record<string, unknown>, secretKeys: string[] = ["password", "token", "secret", "authorization"]): Fields {
  const out: Fields = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = secretKeys.some((s) => k.toLowerCase().includes(s)) ? "[redacted]" : v;
  }
  return out;
}
