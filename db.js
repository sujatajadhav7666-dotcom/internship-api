import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import fs from 'fs';

export async function getDb() {
  const db = await open({
    filename: './internships.db',
    driver: sqlite3.Database,
  });

  const schema = fs.readFileSync('./schema.sql', 'utf-8');
  await db.exec(schema);
  return db;
}
