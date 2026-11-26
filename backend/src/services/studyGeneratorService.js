/**
 * Study Pack Generator Service
 * Dual-Mode Architecture:
 *  - Mode 1 (Current): Antigravity Manual/Agent Generation + Request Queue
 *  - Mode 2 (Future API Key): Automatic LLM generation via GEMINI_API_KEY or OPENAI_API_KEY
 */

const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { getDb } = require('./mongoService');
const { upsertStudyPack } = require('./studyPackService');

const REQUESTS_FILE = resolve(__dirname, '../data/studyPacks/requests.json');

function getGeneratorCapabilities() {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim());

  let activeProvider = 'antigravity';
  if (hasGemini) activeProvider = 'gemini';
  else if (hasOpenAI) activeProvider = 'openai';

  return {
    activeProvider,
    hasApiKey: hasGemini || hasOpenAI,
    providers: {
      antigravity: { enabled: true, label: 'Antigravity Agent (Built-in)' },
      gemini: { enabled: hasGemini, label: 'Google Gemini API' },
      openai: { enabled: hasOpenAI, label: 'OpenAI API' }
    }
  };
}

function slugifyPackId(text) {
  return String(text || 'exam-pack')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'exam-pack';
}

function buildSyllabusGenerationPrompt({ title, sector, qualification, syllabusText }) {
  return `You are an expert Indian government exam educator. Generate a complete structured Study Pack JSON for the following vacancy:
Vacancy Title: ${title}
Sector: ${sector || 'Government Exam'}
Qualification: ${qualification || 'Graduate'}
Syllabus / Exam Pattern Notes:
${syllabusText || 'Standard national recruitment exam syllabus covering General Awareness, Reasoning, Quantitative Aptitude, English/Hindi, and Domain Knowledge.'}

Return ONLY valid JSON matching this schema:
{
  "packId": "short-kebab-case-id",
  "title": "Exam Name — Digital Textbook & MCQ Lab",
  "examCode": "SHORT_CODE",
  "subtitle": "Subject 1 • Subject 2 • Subject 3",
  "sector": "${sector || 'Government'}",
  "matchKeywords": ["keyword1", "keyword2"],
  "syllabusSummary": ["Book 1: ...", "Book 2: ..."],
  "books": [
    {
      "bookId": "book1",
      "data": {
        "id": "book1",
        "title": "Book 1: Subject Name",
        "shortTitle": "Subject Name",
        "fullTitle": "FULL SUBJECT TREATISE",
        "badge": "Exam — Book 1",
        "category": "Core Syllabus",
        "description": "Concise overview",
        "stats": "4 Spreads • 20 MCQs Aligned",
        "coverClass": "book1-theme",
        "tocSubtitle": "Syllabus Roadmap",
        "labBtnLong": "Concept Deep-Dive",
        "labBtnShort": "Concept Lab",
        "labDrawerTitle": "Interactive Concept & Formula Lab",
        "labDrawerSubtitle": "High-yield exam shortcuts, traps & worked examples",
        "deepDiveTabs": [{ "key": "topic1", "label": "Topic 1" }],
        "deepDiveData": { "topic1": { "title": "Topic 1", "html": "<p>Detailed explanation</p>" } },
        "tocData": [{ "chapter": "Ch 1", "title": "Topic", "spreadIndex": 0, "pages": "1-2" }],
        "spreads": [
          {
            "spreadId": 0,
            "left": { "pageNumber": 1, "runningHead": "Chapter 1", "content": "<h2>...</h2><p>...</p>" },
            "right": { "pageNumber": 2, "runningHead": "Chapter 1", "content": "<h3>...</h3><div class='exam-trap-box'>...</div>" }
          }
        ]
      },
      "mcqs": [
        {
          "id": 1,
          "spreadId": 0,
          "question": "Exam-level MCQ question?",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "answer": 0,
          "explanation": "Clear concept explanation."
        }
      ]
    }
  ]
}`;
}

async function callGeminiApi(prompt) {
  const apiKey = process.env.GEMINI_API_KEY.trim();
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 300)}`);
  }

  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini API returned empty content.');
  return JSON.parse(text);
}

async function callOpenAIApi(prompt) {
  const apiKey = process.env.OPENAI_API_KEY.trim();
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You output strictly valid JSON for an interactive textbook and MCQ engine.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.4
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${errText.slice(0, 300)}`);
  }

  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  if (!text) throw new Error('OpenAI API returned empty content.');
  return JSON.parse(text);
}

async function recordAntigravityRequest(payload) {
  const reqEntry = {
    requestId: `req-${Date.now()}`,
    packId: slugifyPackId(payload.title || payload.jobId),
    jobId: payload.jobId || '',
    title: payload.title || '',
    sector: payload.sector || '',
    qualification: payload.qualification || '',
    syllabusText: String(payload.syllabusText || '').slice(0, 4000),
    status: 'pending_antigravity',
    requestedAt: new Date().toISOString()
  };

  try {
    const db = await getDb();
    if (db) {
      await db.collection('study_pack_requests').updateOne(
        { packId: reqEntry.packId },
        { $set: reqEntry },
        { upsert: true }
      );
      return reqEntry;
    }
  } catch (err) {
    console.warn('[StudyGen] Could not save request to MongoDB:', err.message);
  }

  try {
    mkdirSync(resolve(__dirname, '../data/studyPacks'), { recursive: true });
    let list = [];
    if (existsSync(REQUESTS_FILE)) {
      list = JSON.parse(readFileSync(REQUESTS_FILE, 'utf8'));
    }
    list = list.filter(item => item.packId !== reqEntry.packId);
    list.unshift(reqEntry);
    writeFileSync(REQUESTS_FILE, JSON.stringify(list.slice(0, 100), null, 2));
  } catch (err) {
    console.warn('[StudyGen] Could not save local request:', err.message);
  }

  return reqEntry;
}

async function generateOrQueueStudyPack(payload = {}) {
  const { jobId = '', title = '', sector = '', qualification = '', syllabusText = '' } = payload;
  if (!title && !syllabusText) {
    throw new Error('Vacancy title or syllabusText is required.');
  }

  const caps = getGeneratorCapabilities();
  const prompt = buildSyllabusGenerationPrompt({ title, sector, qualification, syllabusText });

  if (caps.activeProvider === 'gemini') {
    const generated = await callGeminiApi(prompt);
    generated.packId = generated.packId || slugifyPackId(title);
    if (jobId) generated.linkedJobIds = Array.from(new Set([...(generated.linkedJobIds || []), jobId]));
    generated.generatedBy = 'gemini-api';
    const saved = await upsertStudyPack(generated);
    return { mode: 'gemini-api', status: 'generated', pack: saved };
  }

  if (caps.activeProvider === 'openai') {
    const generated = await callOpenAIApi(prompt);
    generated.packId = generated.packId || slugifyPackId(title);
    if (jobId) generated.linkedJobIds = Array.from(new Set([...(generated.linkedJobIds || []), jobId]));
    generated.generatedBy = 'openai-api';
    const saved = await upsertStudyPack(generated);
    return { mode: 'openai-api', status: 'generated', pack: saved };
  }

  const reqEntry = await recordAntigravityRequest({ jobId, title, sector, qualification, syllabusText });
  return {
    mode: 'antigravity',
    status: 'queued_for_antigravity',
    request: reqEntry,
    message: 'Queued for Antigravity generation. Add GEMINI_API_KEY or OPENAI_API_KEY in backend/.env later to enable one-click API generation.'
  };
}

module.exports = {
  getGeneratorCapabilities,
  generateOrQueueStudyPack,
  buildSyllabusGenerationPrompt
};
