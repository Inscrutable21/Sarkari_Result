const test = require('node:test');
const assert = require('node:assert/strict');
const {
  listStudyPacks,
  getStudyPack,
  getStudyBook,
  matchStudyPackForJob
} = require('../src/services/studyPackService');
const {
  getGeneratorCapabilities,
  generateOrQueueStudyPack
} = require('../src/services/studyGeneratorService');

test('studyPackService lists DSSSB, RRB NTPC, and UPPSC study packs', async () => {
  const packs = await listStudyPacks();
  const ids = packs.map(p => p.packId);
  assert.ok(ids.includes('dsssb-jsa-cyber-forensic'));
  assert.ok(ids.includes('rrb-ntpc-graduate'));
  assert.ok(ids.includes('uppsc-ro-aro'));
});

test('DSSSB study pack contains 5 books and 1000 total MCQs', async () => {
  const pack = await getStudyPack('dsssb-jsa-cyber-forensic');
  assert.ok(pack);
  assert.equal(pack.booksMeta.length, 5);
  const totalMcqs = pack.booksMeta.reduce((s, b) => s + b.mcqsCount, 0);
  assert.equal(totalMcqs, 1000);

  const book1 = await getStudyBook('dsssb-jsa-cyber-forensic', 'book1');
  assert.ok(book1);
  assert.equal(book1.data.spreads.length, 20);
  assert.equal(book1.mcqs.length, 200);
});

test('matchStudyPackForJob matches vacancies by jobId and keywords', async () => {
  const rrbMatch = await matchStudyPackForJob({
    jobId: 'rrb-ntpc-graduate-cen-06-2026',
    title: 'Railway RRB NTPC Graduate Level CEN 06/2026 Online Form'
  });
  assert.ok(rrbMatch);
  assert.equal(rrbMatch.pack.packId, 'rrb-ntpc-graduate');

  const dsssbMatch = await matchStudyPackForJob({
    jobId: 'dsssb-various-post-oct26',
    title: 'DSSSB Delhi District Courts Various Post Online Form 2026'
  });
  assert.ok(dsssbMatch);
  assert.equal(dsssbMatch.pack.packId, 'dsssb-jsa-cyber-forensic');
});

test('studyGeneratorService reports Antigravity mode when no external API key is set and queues requests', async () => {
  const origGemini = process.env.GEMINI_API_KEY;
  const origOpenAI = process.env.OPENAI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.OPENAI_API_KEY;

  try {
    const caps = getGeneratorCapabilities();
    assert.equal(caps.activeProvider, 'antigravity');
    assert.equal(caps.hasApiKey, false);

    const res = await generateOrQueueStudyPack({
      jobId: 'test-ssc-cgl-2026',
      title: 'SSC CGL 2026 Tier 1 & 2',
      sector: 'Staff Selection (SSC)'
    });
    assert.equal(res.mode, 'antigravity');
    assert.equal(res.status, 'queued_for_antigravity');
  } finally {
    if (origGemini !== undefined) process.env.GEMINI_API_KEY = origGemini;
    if (origOpenAI !== undefined) process.env.OPENAI_API_KEY = origOpenAI;
  }
});
