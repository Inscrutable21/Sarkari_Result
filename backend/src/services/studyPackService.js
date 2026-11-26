/**
 * Study Pack Service
 * Manages interactive vacancy textbooks, deep-dive labs, and spread-aligned MCQ banks.
 * Primary store: MongoDB Atlas (`portal_study_packs`, `portal_study_books`).
 * Fallback store: `backend/src/data/studyPacks/<packId>/`.
 */

const { existsSync, readdirSync, readFileSync, mkdirSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { getDb } = require('./mongoService');

const LOCAL_PACKS_DIR = resolve(__dirname, '../data/studyPacks');

function readLocalPacksIndex() {
  const packs = [];
  if (!existsSync(LOCAL_PACKS_DIR)) return packs;

  const entries = readdirSync(LOCAL_PACKS_DIR, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const metaPath = resolve(LOCAL_PACKS_DIR, entry.name, 'meta.json');
    if (existsSync(metaPath)) {
      try {
        const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
        if (meta && meta.packId) packs.push(meta);
      } catch (err) {
        console.warn(`[StudyPack] Failed to parse local meta.json for ${entry.name}:`, err.message);
      }
    }
  }
  return packs;
}

function readLocalBook(packId, bookId) {
  const safePack = String(packId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const safeBook = String(bookId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safePack || !safeBook) return null;

  const bookPath = resolve(LOCAL_PACKS_DIR, safePack, `${safeBook}.json`);
  if (!existsSync(bookPath)) return null;
  try {
    return JSON.parse(readFileSync(bookPath, 'utf8'));
  } catch (err) {
    console.warn(`[StudyPack] Failed to parse local book ${safePack}/${safeBook}:`, err.message);
    return null;
  }
}

async function listStudyPacks(filter = {}) {
  const localPacks = readLocalPacksIndex();
  const byId = new Map(localPacks.map(p => [p.packId, p]));

  try {
    const db = await getDb();
    if (db) {
      const mongoPacks = await db.collection('portal_study_packs').find({}, { projection: { _id: 0 } }).toArray();
      for (const p of mongoPacks) {
        if (p && p.packId) byId.set(p.packId, p);
      }
    }
  } catch (err) {
    console.warn('[StudyPack] Mongo list fallback to local:', err.message);
  }

  let result = Array.from(byId.values());
  if (filter.q) {
    const q = String(filter.q).toLowerCase().trim();
    result = result.filter(p =>
      (p.title || '').toLowerCase().includes(q) ||
      (p.examCode || '').toLowerCase().includes(q) ||
      (p.subtitle || '').toLowerCase().includes(q) ||
      (p.matchKeywords || []).some(k => k.toLowerCase().includes(q))
    );
  }
  return result.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
}

async function getStudyPack(packId) {
  const safeId = String(packId || '').trim();
  if (!safeId) return null;

  try {
    const db = await getDb();
    if (db) {
      const doc = await db.collection('portal_study_packs').findOne({ packId: safeId }, { projection: { _id: 0 } });
      if (doc) return doc;
    }
  } catch (err) {
    console.warn('[StudyPack] Mongo getStudyPack fallback:', err.message);
  }

  const localPacks = readLocalPacksIndex();
  return localPacks.find(p => p.packId === safeId) || null;
}

async function getStudyBook(packId, bookId) {
  const safePack = String(packId || '').trim();
  const safeBook = String(bookId || '').trim();
  if (!safePack || !safeBook) return null;

  try {
    const db = await getDb();
    if (db) {
      const doc = await db.collection('portal_study_books').findOne(
        { packId: safePack, bookId: safeBook },
        { projection: { _id: 0 } }
      );
      if (doc) return doc;
    }
  } catch (err) {
    console.warn('[StudyPack] Mongo getStudyBook fallback:', err.message);
  }

  return readLocalBook(safePack, safeBook);
}

async function matchStudyPackForJob({ jobId = '', title = '', sector = '' } = {}) {
  const packs = await listStudyPacks();
  if (!packs.length) return null;

  const cleanJobId = String(jobId).trim().toLowerCase();
  const cleanTitle = String(title).trim().toLowerCase();
  const cleanSector = String(sector).trim().toLowerCase();

  // 1. Exact linkedJobIds match
  if (cleanJobId) {
    const exact = packs.find(p =>
      Array.isArray(p.linkedJobIds) && p.linkedJobIds.some(id => String(id).toLowerCase() === cleanJobId)
    );
    if (exact) return { pack: exact, matchType: 'exact_job_id', score: 100 };
  }

  // 2. Keyword scoring against title & sector
  let best = null;
  let bestScore = 0;

  for (const pack of packs) {
    let score = 0;
    const keywords = Array.isArray(pack.matchKeywords) ? pack.matchKeywords : [];
    for (const kw of keywords) {
      const k = String(kw).toLowerCase().trim();
      if (!k) continue;
      if (cleanTitle.includes(k)) score += k.includes(' ') ? 30 : 20;
      else if (cleanSector.includes(k)) score += 5;
    }
    if (pack.examCode && cleanTitle.includes(String(pack.examCode).toLowerCase())) {
      score += 25;
    }
    if (score > bestScore) {
      bestScore = score;
      best = pack;
    }
  }

  if (best && bestScore >= 20) {
    return { pack: best, matchType: 'keyword', score: bestScore };
  }
  return null;
}

async function upsertStudyPack(packPayload, { writeLocal = false } = {}) {
  if (!packPayload || !packPayload.packId || !Array.isArray(packPayload.books)) {
    throw new Error('Invalid study pack payload: packId and books[] are required.');
  }

  const packId = String(packPayload.packId).trim();
  const booksMeta = packPayload.books.map((b, idx) => {
    const data = b.data || b;
    const mcqs = Array.isArray(b.mcqs) ? b.mcqs : (Array.isArray(data.mcqs) ? data.mcqs : []);
    const bookId = b.bookId || data.id || `book${idx + 1}`;
    return {
      id: bookId,
      title: data.title || `Book ${idx + 1}`,
      shortTitle: data.shortTitle || data.title || `Book ${idx + 1}`,
      fullTitle: data.fullTitle || data.title || `Book ${idx + 1}`,
      badge: data.badge || `${packPayload.examCode || 'Exam'} — Book ${idx + 1}`,
      category: data.category || 'Syllabus Treatise',
      description: data.description || '',
      stats: data.stats || `${(data.spreads || []).length} Spreads • ${mcqs.length} MCQs`,
      coverClass: data.coverClass || `book${(idx % 5) + 1}-theme`,
      spreadsCount: Array.isArray(data.spreads) ? data.spreads.length : 0,
      mcqsCount: mcqs.length
    };
  });

  const metaDoc = {
    packId,
    title: packPayload.title || packId,
    examCode: packPayload.examCode || 'EXAM',
    subtitle: packPayload.subtitle || '',
    sector: packPayload.sector || 'General',
    matchKeywords: Array.isArray(packPayload.matchKeywords) ? packPayload.matchKeywords : [],
    linkedJobIds: Array.isArray(packPayload.linkedJobIds) ? packPayload.linkedJobIds : [],
    syllabusSummary: Array.isArray(packPayload.syllabusSummary) ? packPayload.syllabusSummary : [],
    booksMeta,
    generatedBy: packPayload.generatedBy || 'antigravity',
    updatedAt: new Date().toISOString()
  };

  if (writeLocal) {
    const dir = resolve(LOCAL_PACKS_DIR, packId);
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'meta.json'), JSON.stringify(metaDoc, null, 2));
    for (let i = 0; i < packPayload.books.length; i++) {
      const b = packPayload.books[i];
      const data = b.data || b;
      const mcqs = Array.isArray(b.mcqs) ? b.mcqs : (Array.isArray(data.mcqs) ? data.mcqs : []);
      const bookId = b.bookId || data.id || `book${i + 1}`;
      writeFileSync(resolve(dir, `${bookId}.json`), JSON.stringify({ packId, bookId, data, mcqs }));
    }
  }

  const db = await getDb();
  if (db) {
    await db.collection('portal_study_packs').updateOne(
      { packId },
      { $set: metaDoc },
      { upsert: true }
    );
    for (let i = 0; i < packPayload.books.length; i++) {
      const b = packPayload.books[i];
      const data = b.data || b;
      const mcqs = Array.isArray(b.mcqs) ? b.mcqs : (Array.isArray(data.mcqs) ? data.mcqs : []);
      const bookId = b.bookId || data.id || `book${i + 1}`;
      await db.collection('portal_study_books').updateOne(
        { packId, bookId },
        { $set: { packId, bookId, data, mcqs, updatedAt: metaDoc.updatedAt } },
        { upsert: true }
      );
    }
  }

  return metaDoc;
}

async function seedLocalStudyPacksToMongo() {
  const db = await getDb();
  if (!db) return { seeded: 0, reason: 'MongoDB not configured' };

  const localPacks = readLocalPacksIndex();
  let seeded = 0;
  for (const meta of localPacks) {
    const books = [];
    for (const bm of meta.booksMeta || []) {
      const b = readLocalBook(meta.packId, bm.id);
      if (b) books.push(b);
    }
    await upsertStudyPack({ ...meta, books }, { writeLocal: false });
    seeded++;
  }
  return { seeded };
}

module.exports = {
  listStudyPacks,
  getStudyPack,
  getStudyBook,
  matchStudyPackForJob,
  upsertStudyPack,
  seedLocalStudyPacksToMongo
};
