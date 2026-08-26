/**
 * Local SQLite database (react-native-sqlite-storage).
 * Stores all user health records, symptom history, risk assessments and
 * nearby health-centre data entirely on-device. Encrypted at rest via
 * SQLCipher when available (see security.js). Works fully offline.
 */
import SQLite from 'react-native-sqlite-storage';
import { v4 as uuidv4 } from 'react-native-uuid';

// Enable detailed error logging only in dev.
SQLite.DEBUG && SQLite.DEBUG(false);
SQLite.enablePromise(true);

const DB_NAME = 'arogyaai.db';
const DB_VERSION = 1;

let db = null;

async function open() {
  if (db) return db;
  db = await SQLite.openDatabase({ name: DB_NAME, location: 'default' });
  return db;
}

export async function initDatabase() {
  const database = await open();
  await database.transaction((tx) => {
    // Health records (one row per completed screening).
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS health_records (
        id TEXT PRIMARY KEY,
        disease TEXT NOT NULL,
        method TEXT,
        inputs TEXT,
        riskPercent INTEGER,
        riskLevel TEXT,
        confidence REAL,
        contributingFactors TEXT,
        hb REAL,
        createdAt TEXT,
        anonymous INTEGER DEFAULT 1,
        synced INTEGER DEFAULT 0,
        ashaWorkerId TEXT,
        village TEXT
      );
    `);

    // Symptom history (key-value log of every answer over time).
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS symptom_history (
        id TEXT PRIMARY KEY,
        recordId TEXT,
        disease TEXT,
        questionKey TEXT,
        value TEXT,
        createdAt TEXT
      );
    `);

    // Cached nearby health centres (offline 100km radius cache).
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS health_centres (
        id TEXT PRIMARY KEY,
        name TEXT,
        type TEXT,
        lat REAL,
        lng REAL,
        phone TEXT,
        openHours TEXT,
        services TEXT,
        ashaContact TEXT,
        updatedAt TEXT
      );
    `);

    // Audit log of any data access (DPDP Act 2023 compliance).
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        actor TEXT,
        action TEXT,
        detail TEXT,
        createdAt TEXT
      );
    `);

    tx.executeSql(
      `CREATE INDEX IF NOT EXISTS idx_records_disease ON health_records(disease);`
    );
    tx.executeSql(
      `CREATE INDEX IF NOT EXISTS idx_centres_type ON health_centres(type);`
    );
  });
  return database;
}

/* ----------------------------------------------------- health records -- */

export async function insertRecord(record) {
  const database = await open();
  const row = {
    id: record.id || uuidv4(),
    disease: record.disease,
    method: record.method || 'symptom',
    inputs: JSON.stringify(record.inputs || {}),
    riskPercent: record.riskPercent,
    riskLevel: record.riskLevel,
    confidence: record.confidence,
    contributingFactors: JSON.stringify(record.contributingFactors || []),
    hb: record.hb || null,
    createdAt: record.createdAt || new Date().toISOString(),
    anonymous: record.anonymous ? 1 : 0,
    synced: record.synced ? 1 : 0,
    ashaWorkerId: record.ashaWorkerId || null,
    village: record.village || null,
  };
  await database.executeSql(
    `INSERT OR REPLACE INTO health_records
       (id,disease,method,inputs,riskPercent,riskLevel,confidence,contributingFactors,hb,createdAt,anonymous,synced,ashaWorkerId,village)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [row.id, row.disease, row.method, row.inputs, row.riskPercent, row.riskLevel, row.confidence, row.contributingFactors, row.hb, row.createdAt, row.anonymous, row.synced, row.ashaWorkerId, row.village]
  );
  if (record.inputs) {
    const hist = Object.entries(record.inputs).map(([k, v]) => [
      uuidv4(),
      row.id,
      row.disease,
      k,
      JSON.stringify(v),
      row.createdAt,
    ]);
    for (const h of hist) {
      await database.executeSql(
        `INSERT INTO symptom_history (id,recordId,disease,questionKey,value,createdAt) VALUES (?,?,?,?,?,?)`, h
      );
    }
  }
  return row.id;
}

export async function getRecords(limit = 200, disease = null) {
  const database = await open();
  let rows;
  if (disease) {
    [rows] = await database.executeSql(
      `SELECT * FROM health_records WHERE disease=? ORDER BY createdAt DESC LIMIT ?`, [disease, limit]
    );
  } else {
    [rows] = await database.executeSql(
      `SELECT * FROM health_records ORDER BY createdAt DESC LIMIT ?`, [limit]
    );
  }
  return rows.rows.raw().map(deserializeRecord);
}

export async function getUnsyncedRecords() {
  const database = await open();
  const [rows] = await database.executeSql(
    `SELECT * FROM health_records WHERE synced=0 ORDER BY createdAt ASC`
  );
  return rows.rows.raw().map(deserializeRecord);
}

export async function markSynced(ids = []) {
  if (!ids.length) return;
  const database = await open();
  for (const id of ids) {
    await database.executeSql(`UPDATE health_records SET synced=1 WHERE id=?`, [id]);
  }
}

export async function deleteAllRecords() {
  const database = await open();
  await database.executeSql(`DELETE FROM health_records;`);
  await database.executeSql(`DELETE FROM symptom_history;`);
}

function deserializeRecord(r) {
  return {
    ...r,
    inputs: safeParse(r.inputs, {}),
    contributingFactors: safeParse(r.contributingFactors, []),
    anonymous: !!r.anonymous,
    synced: !!r.synced,
  };
}

/* ---------------------------------------------------- health centres -- */

export async function cacheHealthCentres(centres, ashaContactMap = {}) {
  const database = await open();
  const now = new Date().toISOString();
  for (const c of centres) {
    await database.executeSql(
      `INSERT OR REPLACE INTO health_centres
         (id,name,type,lat,lng,phone,openHours,services,ashaContact,updatedAt)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [
        c.id || uuidv4(),
        c.name,
        c.type,
        c.lat,
        c.lng,
        c.phone || null,
        c.openHours || null,
        JSON.stringify(c.services || []),
        c.ashaContact || null,
        now,
      ]
    );
  }
}

export async function getCachedHealthCentres(lat, lng, radiusKm = 100) {
  const database = await open();
  const [rows] = await database.executeSql(
    `SELECT * FROM health_centres ORDER BY updatedAt DESC`
  );
  const all = rows.rows.raw().map((c) => ({
    ...c,
    services: safeParse(c.services, []),
  }));
  if (lat == null || lng == null) return all;
  return all
    .map((c) => ({ ...c, distanceKm: haversine(lat, lng, c.lat, c.lng) }))
    .filter((c) => c.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/* ------------------------------------------------------- audit logs -- */

export async function addAuditLog({ actor, action, detail }) {
  const database = await open();
  await database.executeSql(
    `INSERT INTO audit_logs (id,actor,action,detail,createdAt) VALUES (?,?,?,?,?)`,
    [uuidv4(), actor, action, detail || '', new Date().toISOString()]
  );
}

export async function getAuditLogs(limit = 50) {
  const database = await open();
  const [rows] = await database.executeSql(
    `SELECT * FROM audit_logs ORDER BY createdAt DESC LIMIT ?`, [limit]
  );
  return rows.rows.raw();
}

/* ----------------------------------------------------------- helpers -- */

function safeParse(s, fallback) {
  try {
    return JSON.parse(s);
  } catch (e) {
    return fallback;
  }
}

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export async function closeDatabase() {
  if (db) {
    await db.close();
    db = null;
  }
}

export default {
  initDatabase,
  insertRecord,
  getRecords,
  getUnsyncedRecords,
  markSynced,
  deleteAllRecords,
  cacheHealthCentres,
  getCachedHealthCentres,
  addAuditLog,
  getAuditLogs,
  closeDatabase,
};
