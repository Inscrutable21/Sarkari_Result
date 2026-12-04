/**
 * Secondary Information Services Component
 * Handles Answer Keys, Syllabus, Admissions, and Certificate Verification grids.
 */

import { state, filterItems } from '../state.js';
import { escapeHtml, safeLink } from './utils.js';
import { fetchSecondaryPage } from '../api.js';

const SECONDARY_PAGE_SIZE = 10;
let currentSecondaryPage = 1;
let lastSecondaryKey = '';
let secondaryRequestSeq = 0;

/**
 * Renders Secondary Service Grid (Answer Keys, Syllabus, Admissions, Certificates)
 * @param {HTMLElement} container - Grid container DOM element
 * @param {Array} items - List of secondary items
 */
export function renderSecondaryGrid(container, items) {
  if (!container) return;
  const filtered = filterItems(items);

  const filterKey = `${state.activeSecondaryTab}|${JSON.stringify(state.filters)}|${filtered.length}`;
  if (filterKey !== lastSecondaryKey) {
    currentSecondaryPage = 1;
    lastSecondaryKey = filterKey;
  }

  let paginationEl = document.getElementById('secondary-pagination');
  if (filtered.length === 0) {
    if (paginationEl) paginationEl.innerHTML = '';
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <p>No items found for this section with the current filter.</p>
      </div>
    `;
    return;
  }

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / SECONDARY_PAGE_SIZE));
  if (currentSecondaryPage > totalPages) currentSecondaryPage = totalPages;
  if (currentSecondaryPage < 1) currentSecondaryPage = 1;
  const startIdx = (currentSecondaryPage - 1) * SECONDARY_PAGE_SIZE;
  const pagedItems = filtered.slice(startIdx, startIdx + SECONDARY_PAGE_SIZE);

  container.innerHTML = pagedItems.map(item => `
    <div class="secondary-card" data-id="${escapeHtml(item.id)}">
      <div style="flex: 1;">
        <div style="font-size: 0.925rem; font-weight: 600; line-height: 1.4; margin-bottom: 0.5rem;">
          ${escapeHtml(item.title)}
        </div>
        <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
          <span class="badge badge-sector" style="--badge-color: ${item.sectorColor}; --badge-bg: ${item.sectorColor}15">
            ${escapeHtml(item.sector || 'General')}
          </span>
          <span class="badge badge-state">${escapeHtml(item.state || 'India')}</span>
        </div>
      </div>
      <a href="${safeLink(item.link)}" target="_blank" rel="nofollow noopener" class="btn-secondary-action" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="event.stopPropagation();">
        Open &nearr;
      </a>
    </div>
  `).join('');

  if (!paginationEl) {
    paginationEl = document.createElement('div');
    paginationEl.id = 'secondary-pagination';
    paginationEl.className = 'ctx-pagination-bar';
    container.insertAdjacentElement('afterend', paginationEl);
  }

  if (totalPages <= 1) {
    paginationEl.innerHTML = totalItems > 0
      ? `<span class="ctx-page-info">Showing all ${totalItems} item${totalItems === 1 ? '' : 's'}</span>`
      : '';
    return;
  }

  const endIdx = Math.min(startIdx + SECONDARY_PAGE_SIZE, totalItems);
  let pagesHtml = '';
  for (let p = 1; p <= totalPages; p++) {
    pagesHtml += `<button type="button" class="ctx-page-btn ${p === currentSecondaryPage ? 'is-active' : ''}" data-sec-page="${p}">${p}</button>`;
  }

  paginationEl.innerHTML = `
    <span class="ctx-page-info">Showing ${startIdx + 1}–${endIdx} of ${totalItems} items</span>
    <div class="ctx-page-buttons">
      <button type="button" class="ctx-page-btn" data-sec-page="${currentSecondaryPage - 1}" ${currentSecondaryPage <= 1 ? 'disabled' : ''}>&larr; Prev</button>
      ${pagesHtml}
      <button type="button" class="ctx-page-btn" data-sec-page="${currentSecondaryPage + 1}" ${currentSecondaryPage >= totalPages ? 'disabled' : ''}>Next &rarr;</button>
    </div>
  `;

  paginationEl.querySelectorAll('.ctx-page-btn[data-sec-page]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const targetPage = parseInt(btn.getAttribute('data-sec-page'), 10);
      if (!targetPage || targetPage < 1 || targetPage > totalPages || targetPage === currentSecondaryPage) return;
      const reqId = ++secondaryRequestSeq;
      currentSecondaryPage = targetPage;

      try {
        const res = await fetchSecondaryPage({
          tab: state.activeSecondaryTab,
          q: state.filters.searchQuery,
          sector: state.filters.sector,
          state: state.filters.state,
          qualification: state.filters.qualification,
          page: targetPage,
          limit: SECONDARY_PAGE_SIZE
        });
        if (reqId === secondaryRequestSeq && res?.success && Array.isArray(res.data)) {
          const serverItems = res.data;
          container.innerHTML = serverItems.map(item => `
            <div class="secondary-card" data-id="${escapeHtml(item.id)}">
              <div style="flex: 1;">
                <div style="font-size: 0.925rem; font-weight: 600; line-height: 1.4; margin-bottom: 0.5rem;">${escapeHtml(item.title)}</div>
                <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                  <span class="badge badge-sector" style="--badge-color: ${item.sectorColor}; --badge-bg: ${item.sectorColor}15">${escapeHtml(item.sector || 'General')}</span>
                  <span class="badge badge-state">${escapeHtml(item.state || 'India')}</span>
                </div>
              </div>
              <a href="${safeLink(item.link)}" target="_blank" rel="nofollow noopener" class="btn-secondary-action" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="event.stopPropagation();">Open &nearr;</a>
            </div>
          `).join('');
          renderSecondaryGridPager(paginationEl, res.meta || {}, container, items);
          document.getElementById('secondary-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      } catch {
        // Fallback to local slice
      }

      renderSecondaryGrid(container, items);
      document.getElementById('secondary-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function renderSecondaryGridPager(paginationEl, meta, container, items) {
  const totalItems = meta.total || 0;
  const totalPages = meta.totalPages || 1;
  const page = meta.page || currentSecondaryPage;
  const startIdx = (page - 1) * SECONDARY_PAGE_SIZE;
  const endIdx = Math.min(startIdx + SECONDARY_PAGE_SIZE, totalItems);
  let pagesHtml = '';
  for (let p = 1; p <= totalPages; p++) {
    pagesHtml += `<button type="button" class="ctx-page-btn ${p === page ? 'is-active' : ''}" data-sec-page="${p}">${p}</button>`;
  }
  paginationEl.innerHTML = `
    <span class="ctx-page-info">Showing ${startIdx + 1}–${endIdx} of ${totalItems} items</span>
    <div class="ctx-page-buttons">
      <button type="button" class="ctx-page-btn" data-sec-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>&larr; Prev</button>
      ${pagesHtml}
      <button type="button" class="ctx-page-btn" data-sec-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>Next &rarr;</button>
    </div>
  `;
  paginationEl.querySelectorAll('.ctx-page-btn[data-sec-page]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const targetPage = parseInt(btn.getAttribute('data-sec-page'), 10);
      if (!targetPage || targetPage < 1 || targetPage > totalPages || targetPage === currentSecondaryPage) return;
      const reqId = ++secondaryRequestSeq;
      currentSecondaryPage = targetPage;
      const res = await fetchSecondaryPage({
        tab: state.activeSecondaryTab,
        q: state.filters.searchQuery,
        sector: state.filters.sector,
        state: state.filters.state,
        qualification: state.filters.qualification,
        page: targetPage,
        limit: SECONDARY_PAGE_SIZE
      });
      if (reqId === secondaryRequestSeq && res?.success && Array.isArray(res.data)) {
        container.innerHTML = res.data.map(item => `
          <div class="secondary-card" data-id="${escapeHtml(item.id)}">
            <div style="flex: 1;">
              <div style="font-size: 0.925rem; font-weight: 600; line-height: 1.4; margin-bottom: 0.5rem;">${escapeHtml(item.title)}</div>
              <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                <span class="badge badge-sector" style="--badge-color: ${item.sectorColor}; --badge-bg: ${item.sectorColor}15">${escapeHtml(item.sector || 'General')}</span>
                <span class="badge badge-state">${escapeHtml(item.state || 'India')}</span>
              </div>
            </div>
            <a href="${safeLink(item.link)}" target="_blank" rel="nofollow noopener" class="btn-secondary-action" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="event.stopPropagation();">Open &nearr;</a>
          </div>
        `).join('');
        renderSecondaryGridPager(paginationEl, res.meta || {}, container, items);
        document.getElementById('secondary-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}
