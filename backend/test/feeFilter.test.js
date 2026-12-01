const test = require('node:test');
const assert = require('node:assert/strict');
const { categorizeItem } = require('../src/services/scraper/classifier');

test('categorizeItem extracts exam fee categories (free, under_500, over_500)', () => {
  const freeJob = categorizeItem({
    title: 'Free Govt Apprenticeship 2026',
    details: { applicationFee: { 'General / OBC / SC / ST': '0/- (No Fee)' } }
  }, 'latestJobs');
  assert.equal(freeJob.feeAmount, 0);
  assert.equal(freeJob.feeCategory, 'free');

  const underJob = categorizeItem({
    title: 'UKSSSC Sub-Inspector 2026',
    details: { applicationFee: { 'General / OBC': '300/-', 'SC / ST': '150/-' } }
  }, 'latestJobs');
  assert.equal(underJob.feeAmount, 300);
  assert.equal(underJob.feeCategory, 'under_500');

  const overJob = categorizeItem({
    title: 'SBI SCO Recruitment 2026',
    details: { applicationFee: { 'General / OBC / EWS': '750/-', 'SC / ST / PH': '0/-' } }
  }, 'latestJobs');
  assert.equal(overJob.feeAmount, 750);
  assert.equal(overJob.feeCategory, 'over_500');
});
