/**
 * Graceful DB wrapper: returns fallback when the database is unreachable
 * instead of crashing the whole page (useful in dev before setup).
 */
export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<{ data: T; error: boolean }> {
  try {
    return { data: await fn(), error: false };
  } catch {
    return { data: fallback, error: true };
  }
}

export async function isDbUp(): Promise<boolean> {
  try {
    const { query } = await import("./db");
    await query(`SELECT 1 AS ok`);
    return true;
  } catch {
    return false;
  }
}
