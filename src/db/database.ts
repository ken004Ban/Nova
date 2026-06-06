import * as SQLite from 'expo-sqlite';
import { ROUTINE_BLOCKS } from '../data/routineBlocks';

export type BlockStatus = 'completed' | 'skipped' | 'pending';
export type DayLog = Record<string, BlockStatus>;

let db: SQLite.SQLiteDatabase;

export async function initDatabase(): Promise<void> {
  try {
    db = await SQLite.openDatabaseAsync('routine.db');

    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS daily_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        block_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        completed_at TEXT,
        note TEXT,
        UNIQUE(date, block_id)
      );

      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  } catch (error) {
    console.error('Failed to init database:', error);
  }
}

export function getDatabase(): SQLite.SQLiteDatabase {
  return db;
}

export async function upsertBlockStatus(
  date: string,
  blockId: string,
  status: BlockStatus,
): Promise<void> {
  try {
    const completedAt = status === 'completed' ? new Date().toISOString() : null;
    await db.runAsync(
      `INSERT OR REPLACE INTO daily_log (date, block_id, status, completed_at)
       VALUES (?, ?, ?, ?)`,
      [date, blockId, status, completedAt],
    );
  } catch (error) {
    console.error('Failed to upsert block status:', error);
  }
}

export async function getDayLog(date: string): Promise<DayLog> {
  try {
    const rows = await db.getAllAsync<{
      block_id: string;
      status: string;
    }>('SELECT block_id, status FROM daily_log WHERE date = ?', [date]);

    const log: DayLog = {};
    for (const block of ROUTINE_BLOCKS) {
      log[block.id] = 'pending';
    }
    for (const row of rows) {
      log[row.block_id] = row.status as BlockStatus;
    }
    return log;
  } catch (error) {
    console.error('Failed to get day log:', error);
    const fallback: DayLog = {};
    for (const block of ROUTINE_BLOCKS) {
      fallback[block.id] = 'pending';
    }
    return fallback;
  }
}

export async function getCompletionRateForDate(date: string): Promise<number> {
  try {
    const row = await db.getFirstAsync<{
      total: number;
      completed: number;
    }>(
      `SELECT
         COUNT(*) as total,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
       FROM daily_log
       WHERE date = ?`,
      [date],
    );

    if (!row || row.total === 0) return 0;
    return row.completed / row.total;
  } catch (error) {
    console.error('Failed to get completion rate:', error);
    return 0;
  }
}

export async function getCompletionRatesForRange(
  startDate: string,
  endDate: string,
): Promise<Record<string, number>> {
  try {
    const rows = await db.getAllAsync<{
      date: string;
      total: number;
      completed: number;
    }>(
      `SELECT
         date,
         COUNT(*) as total,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
       FROM daily_log
       WHERE date >= ? AND date <= ?
       GROUP BY date`,
      [startDate, endDate],
    );

    const rates: Record<string, number> = {};
    for (const row of rows) {
      rates[row.date] = row.total > 0 ? row.completed / row.total : 0;
    }
    return rates;
  } catch (error) {
    console.error('Failed to get completion rates for range:', error);
    return {};
  }
}

export async function getCurrentStreak(): Promise<number> {
  try {
    const rows = await db.getAllAsync<{
      date: string;
      total: number;
      completed: number;
    }>(
      `SELECT
         date,
         COUNT(*) as total,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
       FROM daily_log
       GROUP BY date
       ORDER BY date DESC`,
    );

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < rows.length; i++) {
      const rowDate = new Date(rows[i].date + 'T00:00:00');
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);

      if (rowDate.getTime() !== expectedDate.getTime()) break;

      const rate = rows[i].total > 0 ? rows[i].completed / rows[i].total : 0;
      if (rate >= 0.5) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  } catch (error) {
    console.error('Failed to get current streak:', error);
    return 0;
  }
}

export async function getBestStreak(): Promise<number> {
  try {
    const rows = await db.getAllAsync<{
      date: string;
      total: number;
      completed: number;
    }>(
      `SELECT
         date,
         COUNT(*) as total,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
       FROM daily_log
       GROUP BY date
       ORDER BY date ASC`,
    );

    if (rows.length === 0) return 0;

    const datesWithRate = rows.map((r) => ({
      date: new Date(r.date + 'T00:00:00'),
      rate: r.total > 0 ? r.completed / r.total : 0,
    }));

    let bestStreak = 0;
    let currentStreak = 0;

    for (let i = 0; i < datesWithRate.length; i++) {
      if (i > 0) {
        const prevDate = new Date(datesWithRate[i - 1].date);
        const currDate = new Date(datesWithRate[i].date);
        const diffDays =
          (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
        if (diffDays !== 1) {
          currentStreak = 0;
        }
      }

      if (datesWithRate[i].rate >= 0.5) {
        currentStreak++;
        bestStreak = Math.max(bestStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }

    return bestStreak;
  } catch (error) {
    console.error('Failed to get best streak:', error);
    return 0;
  }
}

export async function getSetting(key: string): Promise<string | null> {
  try {
    const row = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_settings WHERE key = ?',
      [key],
    );
    return row?.value ?? null;
  } catch (error) {
    console.error('Failed to get setting:', error);
    return null;
  }
}

export async function setSetting(key: string, value: string): Promise<void> {
  try {
    await db.runAsync(
      'INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)',
      [key, value],
    );
  } catch (error) {
    console.error('Failed to set setting:', error);
  }
}
