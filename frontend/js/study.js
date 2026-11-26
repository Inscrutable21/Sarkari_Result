/**
 * Sarkari Hith Study Hub — Dynamic Multi-Vacancy 3D Textbook & MCQ Engine
 * Integrates the DSSSB 3D Interactive Digital Textbook & Practical Lab for every vacancy.
 */

window.openMCQForSpread = window.openMCQForSpread || function () {};
window.openMCQForCurrentSpread = window.openMCQForCurrentSpread || function () {};
window.openMCQModal = window.openMCQModal || function () {};

document.addEventListener('DOMContentLoaded', async () => {
  // DOM Elements
  const loadingOverlay = document.getElementById('studyLoadingOverlay');
  const loadingText = document.getElementById('studyLoadingText');
  const leftPageEl = document.getElementById('leftPage');
  const rightPageEl = document.getElementById('rightPage');
  const textbook = document.getElementById('textbook');
  const turningLeaf = document.getElementById('turningLeaf');
  const leafFront = document.getElementById('leafFront');
  const leafBack = document.getElementById('leafBack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const firstPageBtn = document.getElementById('firstPageBtn');
  const lastPageBtn = document.getElementById('lastPageBtn');
  const autoFlipBtn = document.getElementById('autoFlipBtn');
  const pageRange = document.getElementById('pageRange');
  const pageIndicator = document.getElementById('pageIndicator');

  const tocToggleBtn = document.getElementById('tocToggleBtn');
  const tocDrawer = document.getElementById('tocDrawer');
  const closeTocBtn = document.getElementById('closeTocBtn');
  const tocSubtitle = document.getElementById('tocSubtitle');
  const tocList = document.getElementById('tocList');
  const tocDeepDiveBtn = document.getElementById('tocDeepDiveBtn');

  const deepDiveToggleBtn = document.getElementById('deepDiveToggleBtn');
  const deepDiveDrawer = document.getElementById('deepDiveDrawer');
  const closeDeepDiveBtn = document.getElementById('closeDeepDiveBtn');
  const deepDiveTitle = document.getElementById('deepDiveTitle');
  const deepDiveSubtitle = document.getElementById('deepDiveSubtitle');
  const deepDiveTabs = document.getElementById('deepDiveTabs');
  const deepDiveBody = document.getElementById('deepDiveBody');
  const drawerOverlay = document.getElementById('drawerOverlay');

  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const searchResultsDropdown = document.getElementById('searchResultsDropdown');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const fontSizeIncBtn = document.getElementById('fontSizeIncBtn');
  const fontSizeDecBtn = document.getElementById('fontSizeDecBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const viewModeToggleBtn = document.getElementById('viewModeToggleBtn');
  const audioNarrationBtn = document.getElementById('audioNarrationBtn');
  const bottomAudioBtn = document.getElementById('bottomAudioBtn');
  const audioStatusText = document.getElementById('audioStatusText');

  const bookSwitcher = document.getElementById('bookSwitcher');
  const libraryModalBtn = document.getElementById('libraryModalBtn');
  const bookshelfModal = document.getElementById('bookshelfModal');
  const closeBookshelfBtn = document.getElementById('closeBookshelfBtn');
  const bookshelfGrid = document.getElementById('bookshelfGrid');
  const bookshelfPackBadge = document.getElementById('bookshelfPackBadge');
  const bookshelfPackSubtitle = document.getElementById('bookshelfPackSubtitle');

  const vacancyHubBtn = document.getElementById('vacancyHubBtn');
  const activePackShortLabel = document.getElementById('activePackShortLabel');
  const vacancyHubModal = document.getElementById('vacancyHubModal');
  const closeVacancyHubBtn = document.getElementById('closeVacancyHubBtn');
  const vacancyHubSearch = document.getElementById('vacancyHubSearch');
  const vacancyHubGrid = document.getElementById('vacancyHubGrid');

  const testSpreadBtn = document.getElementById('testSpreadBtn');
  const testSpreadBtnLabel = document.getElementById('testSpreadBtnLabel');
  const mcqModalBtn = document.getElementById('mcqModalBtn');
  const mcqTotalLabel = document.getElementById('mcqTotalLabel');
  const toastNotification = document.getElementById('toastNotification');

  // MCQ Modal Elements
  const mcqModal = document.getElementById('mcqModal');
  const closeMcqBtn = document.getElementById('closeMcqBtn');
  const mcqExamBadge = document.getElementById('mcqExamBadge');
  const mcqModalTitle = document.getElementById('mcqModalTitle');
  const mcqModalSubtitle = document.getElementById('mcqModalSubtitle');
  const mcqBookTabs = document.getElementById('mcqBookTabs');
  const mcqQuestionCounter = document.getElementById('mcqQuestionCounter');
  const mcqScoreCorrect = document.getElementById('mcqScoreCorrect');
  const mcqScoreAttempted = document.getElementById('mcqScoreAttempted');
  const mcqScorePercent = document.getElementById('mcqScorePercent');
  const mcqModePracticeBtn = document.getElementById('mcqModePracticeBtn');
  const mcqModeTestBtn = document.getElementById('mcqModeTestBtn');
  const mcqFontDecBtn = document.getElementById('mcqFontDecBtn');
  const mcqFontIncBtn = document.getElementById('mcqFontIncBtn');
  const mcqFontSizeLabel = document.getElementById('mcqFontSizeLabel');
  const mcqSpreadFilterSelect = document.getElementById('mcqSpreadFilterSelect');
  const mcqJumpSelect = document.getElementById('mcqJumpSelect');
  const mcqSearchInput = document.getElementById('mcqSearchInput');
  const mcqResetBtn = document.getElementById('mcqResetBtn');
  const mcqProgressFill = document.getElementById('mcqProgressFill');
  const mcqQNumber = document.getElementById('mcqQNumber');
  const mcqBookPill = document.getElementById('mcqBookPill');
  const mcqSpreadSourceBadge = document.getElementById('mcqSpreadSourceBadge');
  const mcqViewInNotesBtn = document.getElementById('mcqViewInNotesBtn');
  const mcqQText = document.getElementById('mcqQText');
  const mcqOptionsContainer = document.getElementById('mcqOptionsContainer');
  const mcqExplanationBox = document.getElementById('mcqExplanationBox');
  const mcqVerdictBadge = document.getElementById('mcqVerdictBadge');
  const mcqExplanationText = document.getElementById('mcqExplanationText');
  const mcqExplanationNotesBtn = document.getElementById('mcqExplanationNotesBtn');
  const mcqExplSpreadNum = document.getElementById('mcqExplSpreadNum');
  const mcqExplPageRange = document.getElementById('mcqExplPageRange');
  const mcqPrevBtn = document.getElementById('mcqPrevBtn');
  const mcqNextBtn = document.getElementById('mcqNextBtn');
  const mcqRandomBtn = document.getElementById('mcqRandomBtn');

  // State
  let allPacks = [];
  let activePack = null;
  const loadedBooksCache = new Map(); // key: `${packId}:${bookId}` -> { data, mcqs }
  let activeBookId = 'book1';
  let currentBook = null;
  let spreads = [];
  let tocData = [];
  let deepDiveData = {};
  let deepDiveTabsConfig = [];
  let pages = [];

  let isSinglePage = window.innerWidth <= 768;
  let currentSpread = 0;
  let currentPageIndex = 0;
  let isFlipping = false;
  let isAutoFlip = false;
  let autoFlipInterval = null;
  let isSpeaking = false;
  let currentThemeIndex = 0;
  const themes = ['theme-parchment', 'theme-white', 'theme-dark'];
  let currentFontSizePercent = 100;

  // MCQ State
  let mcqActiveBook = 'book1';
  let mcqCurrentIndex = 0;
  let mcqMode = 'practice';
  let mcqFontScale = 1.05;
  let mcqCurrentSpreadFilter = 'all';
  const mcqUserAnswers = {}; // key: `${packId}:${bookId}` -> { [idx]: optIdx }

  const BOOK_ICONS = ['📖', '🔬', '⚡', '📱', '🛡️', '📘', '🧠'];
  const BOOK_THEME_CLASSES = ['', 'badge-teal', 'badge-purple', 'badge-emerald', 'badge-amber'];

  function showLoading(msg = 'Loading...') {
    if (loadingText) loadingText.textContent = msg;
    if (loadingOverlay) loadingOverlay.classList.remove('hidden');
  }
  function hideLoading() {
    if (loadingOverlay) loadingOverlay.classList.add('hidden');
  }

  let toastTimer = null;
  function showNotification(message, icon = '📖') {
    if (!toastNotification) return;
    toastNotification.innerHTML = `<span class="toast-icon">${icon}</span> <span>${message}</span>`;
    toastNotification.classList.remove('hidden');
    toastNotification.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotification.classList.remove('visible');
      setTimeout(() => toastNotification.classList.add('hidden'), 300);
    }, 2400);
  }
  const showToast = (msg, icon = '🎯') => showNotification(msg, icon);

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =========================================================================
  // API FETCHERS
  // =========================================================================
  async function fetchJson(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function loadBookContent(packId, bookId) {
    const cacheKey = `${packId}:${bookId}`;
    if (loadedBooksCache.has(cacheKey)) {
      return loadedBooksCache.get(cacheKey);
    }
    const res = await fetchJson(`/api/study/book?packId=${encodeURIComponent(packId)}&bookId=${encodeURIComponent(bookId)}`);
    if (!res.success || !res.data) throw new Error(res.error || 'Book not found');
    const payload = { data: res.data.data, mcqs: res.data.mcqs || [] };
    loadedBooksCache.set(cacheKey, payload);
    return payload;
  }

  // =========================================================================
  // PACK & BOOK INITIALIZATION
  // =========================================================================
  async function loadPack(packId, targetBookId = null, targetSpread = 0) {
    showLoading(`Loading ${packId} syllabus & books...`);
    try {
      const packRes = await fetchJson(`/api/study/pack?id=${encodeURIComponent(packId)}`);
      if (!packRes.success || !packRes.data) throw new Error('Study pack not found');
      activePack = packRes.data;

      document.title = `${activePack.title} | Sarkari Hith Study Hub`;
      if (activePackShortLabel) activePackShortLabel.textContent = activePack.examCode || 'Vacancy';

      const url = new URL(window.location.href);
      url.searchParams.set('pack', activePack.packId);
      window.history.replaceState({}, '', url.toString());

      const booksMeta = activePack.booksMeta || [];
      const firstBookId = targetBookId && booksMeta.some(b => b.id === targetBookId)
        ? targetBookId
        : (booksMeta[0]?.id || 'book1');

      renderBookSwitcher();
      renderBookshelfModal();
      renderMcqBookTabs();

      const totalMcqs = booksMeta.reduce((sum, b) => sum + (b.mcqsCount || 0), 0);
      if (mcqTotalLabel) mcqTotalLabel.textContent = `${totalMcqs} MCQs`;
      if (mcqExamBadge) mcqExamBadge.textContent = `${activePack.examCode || 'Exam'} Examination Series`;
      if (mcqModalTitle) mcqModalTitle.textContent = `${totalMcqs.toLocaleString()} Practice & Examination MCQs`;

      await activateBook(firstBookId, targetSpread);
    } catch (err) {
      showNotification(`Failed to load study pack: ${err.message}`, '⚠️');
    } finally {
      hideLoading();
    }
  }

  async function activateBook(bookId, targetSpread = 0) {
    if (!activePack) return;
    showLoading('Opening textbook...');
    try {
      stopAudioNarration();
      const loaded = await loadBookContent(activePack.packId, bookId);
      activeBookId = bookId;
      currentBook = loaded.data;
      spreads = currentBook.spreads || [];
      tocData = currentBook.tocData || [];
      deepDiveData = currentBook.deepDiveData || {};
      deepDiveTabsConfig = currentBook.deepDiveTabs || [];
      updatePagesList();

      // Update active tab in Book Switcher
      bookSwitcher.querySelectorAll('.book-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.bookId === activeBookId);
      });

      // Update Deep-Dive button labels
      if (deepDiveToggleBtn) {
        const longLabel = deepDiveToggleBtn.querySelector('.deepdive-label-long');
        const shortLabel = deepDiveToggleBtn.querySelector('.deepdive-label-short');
        if (longLabel) longLabel.textContent = currentBook.labBtnLong || 'Concept Deep-Dive';
        if (shortLabel) shortLabel.textContent = currentBook.labBtnShort || 'Lab';
        deepDiveToggleBtn.title = currentBook.labDrawerSubtitle || 'In-Depth Concept Analysis';
      }

      if (tocSubtitle) tocSubtitle.textContent = currentBook.tocSubtitle || currentBook.shortTitle || 'Syllabus Guide';
      initTOC();
      updateDeepDiveDrawerConfig();
      updateBookshelfActiveState();

      currentSpread = Math.max(0, Math.min(targetSpread || 0, Math.max(0, spreads.length - 1)));
      currentPageIndex = currentSpread * 2;

      document.body.setAttribute('data-active-book', activeBookId);
      renderCurrentView();
      showNotification(`Opened ${currentBook.shortTitle || currentBook.title}`, '📖');
    } catch (err) {
      showNotification(`Error opening book: ${err.message}`, '⚠️');
    } finally {
      hideLoading();
    }
  }

  function renderBookSwitcher() {
    if (!bookSwitcher || !activePack) return;
    const booksMeta = activePack.booksMeta || [];
    bookSwitcher.innerHTML = booksMeta.map((b, idx) => `
      <button class="book-tab-btn ${b.id === activeBookId ? 'active' : ''}" data-book-id="${escapeHtml(b.id)}" title="${escapeHtml(b.title)} (Alt+${idx + 1})">
        <span class="book-tab-icon">${BOOK_ICONS[idx % BOOK_ICONS.length]}</span>
        <span class="book-tab-label">${escapeHtml(b.shortTitle || b.title)}</span>
      </button>
    `).join('');

    bookSwitcher.querySelectorAll('.book-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => activateBook(btn.dataset.bookId, 0));
    });
  }

  function renderBookshelfModal() {
    if (!bookshelfGrid || !activePack) return;
    if (bookshelfPackBadge) bookshelfPackBadge.textContent = activePack.title;
    if (bookshelfPackSubtitle) bookshelfPackSubtitle.textContent = activePack.subtitle || 'Select a textbook from this vacancy study pack';

    const booksMeta = activePack.booksMeta || [];
    bookshelfGrid.innerHTML = booksMeta.map((b, idx) => {
      const n = (idx % 5) + 1;
      const badgeCls = BOOK_THEME_CLASSES[idx % 5] || '';
      return `
        <div class="book-card-item ${b.id === activeBookId ? 'active-reading' : ''}" data-book-id="${escapeHtml(b.id)}">
          <div class="book-card-spine spine-book${n}"></div>
          <div class="book-card-cover cover-book${n}">
            <div class="card-badge ${badgeCls}">${escapeHtml(b.badge || `Book ${idx + 1}`)}</div>
            <h3 class="card-title">${escapeHtml(b.fullTitle || b.title)}</h3>
            <p class="card-subtitle">${escapeHtml(b.description || '')}</p>
            <div class="card-meta">
              <span>${b.spreadsCount || 0} Spreads</span> • <span>${(b.spreadsCount || 0) * 2} Pages</span> • <span>${b.mcqsCount || 0} MCQs</span>
            </div>
            <div class="card-action">
              <span class="active-badge ${b.id === activeBookId ? '' : 'hidden'}"><span class="pulse-dot"></span> Currently Reading</span>
              <button class="btn-card-open" data-book-id="${escapeHtml(b.id)}">Read ${escapeHtml(b.shortTitle || `Book ${idx + 1}`)} &rarr;</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    bookshelfGrid.querySelectorAll('.book-card-item, .btn-card-open').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const bid = el.dataset.bookId || el.closest('.book-card-item')?.dataset.bookId;
        if (bid) {
          closeBookshelfModal();
          activateBook(bid, 0);
        }
      });
    });
  }

  function updateBookshelfActiveState() {
    if (!bookshelfGrid) return;
    bookshelfGrid.querySelectorAll('.book-card-item').forEach(card => {
      const isAct = card.dataset.bookId === activeBookId;
      card.classList.toggle('active-reading', isAct);
      const badge = card.querySelector('.active-badge');
      if (badge) badge.classList.toggle('hidden', !isAct);
    });
  }

  // =========================================================================
  // VACANCY HUB MODAL
  // =========================================================================
  function renderVacancyHubGrid(filter = '') {
    if (!vacancyHubGrid) return;
    const q = filter.toLowerCase().trim();
    const filtered = allPacks.filter(p =>
      !q ||
      (p.title || '').toLowerCase().includes(q) ||
      (p.examCode || '').toLowerCase().includes(q) ||
      (p.subtitle || '').toLowerCase().includes(q) ||
      (p.matchKeywords || []).some(k => k.toLowerCase().includes(q))
    );

    if (!filtered.length) {
      vacancyHubGrid.innerHTML = `<div style="grid-column: 1/-1; padding: 24px; text-align: center; color: var(--text-muted);">No matching vacancy study packs found.</div>`;
      return;
    }

    vacancyHubGrid.innerHTML = filtered.map(p => {
      const isAct = activePack && activePack.packId === p.packId;
      const booksCount = (p.booksMeta || []).length;
      const mcqsCount = (p.booksMeta || []).reduce((s, b) => s + (b.mcqsCount || 0), 0);
      return `
        <button type="button" class="vacancy-pack-card ${isAct ? 'is-active' : ''}" data-pack-id="${escapeHtml(p.packId)}">
          <span class="vacancy-pack-badge">${escapeHtml(p.examCode || 'EXAM')} • ${escapeHtml(p.sector || 'Govt')}</span>
          <h3 class="vacancy-pack-title">${escapeHtml(p.title)}</h3>
          <p class="vacancy-pack-sub">${escapeHtml(p.subtitle || '')}</p>
          <div class="vacancy-pack-meta">📚 ${booksCount} Book(s) • 🎯 ${mcqsCount} MCQs • ${isAct ? '✓ Active' : 'Open Study Pack →'}</div>
        </button>
      `;
    }).join('');

    vacancyHubGrid.querySelectorAll('.vacancy-pack-card').forEach(card => {
      card.addEventListener('click', () => {
        const pid = card.dataset.packId;
        closeVacancyHubModal();
        if (pid && (!activePack || activePack.packId !== pid)) {
          loadPack(pid);
        }
      });
    });
  }

  function openVacancyHubModal() {
    renderVacancyHubGrid(vacancyHubSearch ? vacancyHubSearch.value : '');
    if (vacancyHubModal) {
      vacancyHubModal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }
  }
  function closeVacancyHubModal() {
    if (vacancyHubModal) {
      vacancyHubModal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  if (vacancyHubBtn) vacancyHubBtn.addEventListener('click', openVacancyHubModal);
  if (closeVacancyHubBtn) closeVacancyHubBtn.addEventListener('click', closeVacancyHubModal);
  if (vacancyHubSearch) vacancyHubSearch.addEventListener('input', e => renderVacancyHubGrid(e.target.value));

  // =========================================================================
  // PAGE RENDERING & 3D FLIP ENGINE
  // =========================================================================
  function updatePagesList() {
    pages = [];
    spreads.forEach((spread, sIdx) => {
      if (spread.left) pages.push({ ...spread.left, spreadIndex: sIdx, side: 'left' });
      if (spread.right) pages.push({ ...spread.right, spreadIndex: sIdx, side: 'right' });
    });
  }

  function renderPageMarkup(pageData) {
    if (!pageData) return '<div class="page-body"><p>End of book.</p></div>';
    return `
      <div class="page-header">
        <span class="running-head">${pageData.runningHead || ''}</span>
        <span class="page-num-top">Page ${pageData.pageNumber || ''}</span>
      </div>
      <div class="page-body">${pageData.content || ''}</div>
      <div class="page-footer">
        <span>${activePack?.examCode || 'Sarkari Hith'} • ${currentBook?.shortTitle || ''}</span>
        <span>${pageData.pageNumber || ''}</span>
      </div>
    `;
  }

  function renderCurrentView() {
    if (!spreads.length) return;
    if (isSinglePage) {
      textbook.classList.add('single-page-mode');
      if (viewModeToggleBtn) viewModeToggleBtn.textContent = '2-Page';
      const page = pages[currentPageIndex] || pages[0];
      leftPageEl.innerHTML = renderPageMarkup(page);
      rightPageEl.innerHTML = '';
      if (pageRange) {
        pageRange.max = Math.max(0, pages.length - 1);
        pageRange.value = currentPageIndex;
      }
      if (pageIndicator) {
        pageIndicator.textContent = `Page ${currentPageIndex + 1} of ${pages.length}`;
      }
      currentSpread = page ? page.spreadIndex : 0;
    } else {
      textbook.classList.remove('single-page-mode');
      if (viewModeToggleBtn) viewModeToggleBtn.textContent = '1-Page';
      const spread = spreads[currentSpread] || spreads[0];
      leftPageEl.innerHTML = renderPageMarkup(spread.left);
      rightPageEl.innerHTML = renderPageMarkup(spread.right);
      if (pageRange) {
        pageRange.max = Math.max(0, spreads.length - 1);
        pageRange.value = currentSpread;
      }
      const pL = spread.left?.pageNumber || (currentSpread * 2 + 1);
      const pR = spread.right?.pageNumber || (currentSpread * 2 + 2);
      if (pageIndicator) {
        pageIndicator.textContent = `Spread ${currentSpread + 1} of ${spreads.length} (Pages ${pL}–${pR})`;
      }
    }
    updateSpreadQuizButtonLabel();
    updateNavButtonsState();
    highlightActiveTOC();
  }

  function updateSpreadQuizButtonLabel() {
    if (!testSpreadBtnLabel) return;
    const mcqsPerSpread = getMcqsPerTopic();
    const topicIdx = getTopicIndexForSpread(currentSpread);
    const qStart = topicIdx * mcqsPerSpread + 1;
    const qEnd = qStart + mcqsPerSpread - 1;
    testSpreadBtnLabel.textContent = `🎯 Q${qStart}–Q${qEnd}`;
  }

  function updateNavButtonsState() {
    if (isSinglePage) {
      if (prevBtn) prevBtn.disabled = currentPageIndex <= 0;
      if (firstPageBtn) firstPageBtn.disabled = currentPageIndex <= 0;
      if (nextBtn) nextBtn.disabled = currentPageIndex >= pages.length - 1;
      if (lastPageBtn) lastPageBtn.disabled = currentPageIndex >= pages.length - 1;
    } else {
      if (prevBtn) prevBtn.disabled = currentSpread <= 0;
      if (firstPageBtn) firstPageBtn.disabled = currentSpread <= 0;
      if (nextBtn) nextBtn.disabled = currentSpread >= spreads.length - 1;
      if (lastPageBtn) lastPageBtn.disabled = currentSpread >= spreads.length - 1;
    }
  }

  function turnToSpread(targetSpread) {
    if (targetSpread < 0 || targetSpread >= spreads.length || isFlipping) return;
    if (isSinglePage) {
      currentPageIndex = targetSpread * 2;
      renderCurrentView();
      return;
    }
    if (targetSpread === currentSpread) return;

    const isForward = targetSpread > currentSpread;
    isFlipping = true;
    const oldSpread = spreads[currentSpread];
    const newSpread = spreads[targetSpread];

    if (turningLeaf && leafFront && leafBack) {
      if (isForward) {
        leafFront.innerHTML = renderPageMarkup(oldSpread.right);
        leafBack.innerHTML = renderPageMarkup(newSpread.left);
        rightPageEl.innerHTML = renderPageMarkup(newSpread.right);
        turningLeaf.className = 'turning-leaf flip-forward';
      } else {
        leafFront.innerHTML = renderPageMarkup(newSpread.right);
        leafBack.innerHTML = renderPageMarkup(oldSpread.left);
        leftPageEl.innerHTML = renderPageMarkup(newSpread.left);
        turningLeaf.className = 'turning-leaf flip-backward';
      }
      setTimeout(() => {
        currentSpread = targetSpread;
        currentPageIndex = currentSpread * 2;
        turningLeaf.className = 'turning-leaf';
        renderCurrentView();
        isFlipping = false;
      }, 520);
    } else {
      currentSpread = targetSpread;
      currentPageIndex = currentSpread * 2;
      renderCurrentView();
      isFlipping = false;
    }
  }

  function nextPage() {
    if (isSinglePage) {
      if (currentPageIndex < pages.length - 1) {
        currentPageIndex++;
        renderCurrentView();
      }
    } else if (currentSpread < spreads.length - 1) {
      turnToSpread(currentSpread + 1);
    }
  }

  function prevPage() {
    if (isSinglePage) {
      if (currentPageIndex > 0) {
        currentPageIndex--;
        renderCurrentView();
      }
    } else if (currentSpread > 0) {
      turnToSpread(currentSpread - 1);
    }
  }

  if (nextBtn) nextBtn.addEventListener('click', nextPage);
  if (prevBtn) prevBtn.addEventListener('click', prevPage);
  if (firstPageBtn) firstPageBtn.addEventListener('click', () => {
    if (isSinglePage) { currentPageIndex = 0; renderCurrentView(); } else turnToSpread(0);
  });
  if (lastPageBtn) lastPageBtn.addEventListener('click', () => {
    if (isSinglePage) { currentPageIndex = Math.max(0, pages.length - 1); renderCurrentView(); }
    else turnToSpread(Math.max(0, spreads.length - 1));
  });
  if (pageRange) {
    pageRange.addEventListener('input', e => {
      const val = parseInt(e.target.value, 10) || 0;
      if (isSinglePage) { currentPageIndex = val; renderCurrentView(); } else turnToSpread(val);
    });
  }

  // =========================================================================
  // TOC & DEEP-DIVE DRAWERS
  // =========================================================================
  function initTOC() {
    if (!tocList) return;
    tocList.innerHTML = (tocData || []).map((item, idx) => `
      <li class="toc-item" data-spread="${item.spreadIndex ?? idx}">
        <span class="toc-ch">${escapeHtml(item.chapter || `Topic ${idx + 1}`)}</span>
        <span class="toc-title">${escapeHtml(item.title || '')}</span>
        <span class="toc-pages">P. ${escapeHtml(item.pages || `${idx * 2 + 1}-${idx * 2 + 2}`)}</span>
      </li>
    `).join('');

    tocList.querySelectorAll('.toc-item').forEach(el => {
      el.addEventListener('click', () => {
        const sIdx = parseInt(el.dataset.spread, 10) || 0;
        closeAllDrawers();
        turnToSpread(sIdx);
      });
    });
    highlightActiveTOC();
  }

  function highlightActiveTOC() {
    if (!tocList) return;
    tocList.querySelectorAll('.toc-item').forEach(el => {
      el.classList.toggle('active', parseInt(el.dataset.spread, 10) === currentSpread);
    });
  }

  function updateDeepDiveDrawerConfig() {
    if (!currentBook) return;
    if (deepDiveTitle) deepDiveTitle.textContent = currentBook.labDrawerTitle || 'Interactive Concept & Case Studies Lab';
    if (deepDiveSubtitle) deepDiveSubtitle.textContent = currentBook.labDrawerSubtitle || 'Deep Syllabus Dissection & Exam Traps';

    if (deepDiveTabs) {
      deepDiveTabs.innerHTML = (deepDiveTabsConfig || []).map((t, idx) => `
        <button class="deepdive-tab ${idx === 0 ? 'active' : ''}" data-dd-key="${escapeHtml(t.key)}">${escapeHtml(t.label)}</button>
      `).join('');

      deepDiveTabs.querySelectorAll('.deepdive-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          deepDiveTabs.querySelectorAll('.deepdive-tab').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          renderDeepDiveContent(btn.dataset.ddKey);
        });
      });
    }

    const firstKey = deepDiveTabsConfig[0]?.key;
    if (firstKey) renderDeepDiveContent(firstKey);
    else if (deepDiveBody) deepDiveBody.innerHTML = '<p style="padding: 16px;">No deep-dive modules for this book yet.</p>';
  }

  function renderDeepDiveContent(key) {
    if (!deepDiveBody) return;
    const entry = deepDiveData[key];
    if (!entry) {
      deepDiveBody.innerHTML = '<p style="padding: 16px;">Module not found.</p>';
      return;
    }
    if (typeof entry === 'string') {
      deepDiveBody.innerHTML = entry;
    } else {
      deepDiveBody.innerHTML = `
        ${entry.title ? `<h4 style="margin-top:0;">${entry.title}</h4>` : ''}
        ${entry.html || entry.content || ''}
      `;
    }
  }

  function closeAllDrawers() {
    if (tocDrawer) tocDrawer.classList.add('hidden');
    if (deepDiveDrawer) deepDiveDrawer.classList.add('hidden');
    if (drawerOverlay) drawerOverlay.classList.add('hidden');
  }
  function openTocDrawer() {
    closeAllDrawers();
    if (tocDrawer) tocDrawer.classList.remove('hidden');
    if (drawerOverlay) drawerOverlay.classList.remove('hidden');
  }
  function openDeepDiveDrawer() {
    closeAllDrawers();
    if (deepDiveDrawer) deepDiveDrawer.classList.remove('hidden');
    if (drawerOverlay) drawerOverlay.classList.remove('hidden');
  }

  if (tocToggleBtn) tocToggleBtn.addEventListener('click', openTocDrawer);
  if (closeTocBtn) closeTocBtn.addEventListener('click', closeAllDrawers);
  if (deepDiveToggleBtn) deepDiveToggleBtn.addEventListener('click', openDeepDiveDrawer);
  if (tocDeepDiveBtn) tocDeepDiveBtn.addEventListener('click', openDeepDiveDrawer);
  if (closeDeepDiveBtn) closeDeepDiveBtn.addEventListener('click', closeAllDrawers);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeAllDrawers);

  function openBookshelfModal() {
    updateBookshelfActiveState();
    if (bookshelfModal) {
      bookshelfModal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }
  }
  function closeBookshelfModal() {
    if (bookshelfModal) {
      bookshelfModal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }
  if (libraryModalBtn) libraryModalBtn.addEventListener('click', openBookshelfModal);
  if (closeBookshelfBtn) closeBookshelfBtn.addEventListener('click', closeBookshelfModal);

  // =========================================================================
  // SEARCH ACROSS LOADED BOOKS
  // =========================================================================
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (clearSearchBtn) clearSearchBtn.classList.toggle('hidden', !q);
      if (!q || q.length < 2) {
        if (searchResultsDropdown) searchResultsDropdown.classList.add('hidden');
        return;
      }
      const matches = [];
      for (const [key, entry] of loadedBooksCache.entries()) {
        if (!activePack || !key.startsWith(`${activePack.packId}:`)) continue;
        const bId = key.split(':')[1];
        const bData = entry.data;
        (bData.spreads || []).forEach((s, sIdx) => {
          const text = `${s.left?.runningHead || ''} ${s.right?.runningHead || ''} ${s.left?.content || ''} ${s.right?.content || ''}`
            .replace(/<[^>]+>/g, ' ');
          const idx = text.toLowerCase().indexOf(q);
          if (idx !== -1) {
            const snippet = text.slice(Math.max(0, idx - 30), idx + 80).trim();
            matches.push({ bookId: bId, bookTitle: bData.shortTitle || bId, spreadIdx: sIdx, snippet });
          }
        });
      }
      if (!searchResultsDropdown) return;
      if (!matches.length) {
        searchResultsDropdown.innerHTML = '<div class="search-empty">No matches in loaded books.</div>';
      } else {
        searchResultsDropdown.innerHTML = matches.slice(0, 15).map(m => `
          <div class="search-result-item" data-book="${escapeHtml(m.bookId)}" data-spread="${m.spreadIdx}">
            <div class="search-res-meta">${escapeHtml(m.bookTitle)} • Spread ${m.spreadIdx + 1}</div>
            <div class="search-res-snippet">...${escapeHtml(m.snippet)}...</div>
          </div>
        `).join('');
        searchResultsDropdown.querySelectorAll('.search-result-item').forEach(el => {
          el.addEventListener('click', async () => {
            searchResultsDropdown.classList.add('hidden');
            const targetBook = el.dataset.book;
            const targetSp = parseInt(el.dataset.spread, 10) || 0;
            if (targetBook !== activeBookId) await activateBook(targetBook, targetSp);
            else turnToSpread(targetSp);
          });
        });
      }
      searchResultsDropdown.classList.remove('hidden');
    });
  }
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      if (searchResultsDropdown) searchResultsDropdown.classList.add('hidden');
    });
  }

  // =========================================================================
  // VIEW, FONT, THEME, AUDIO, AUTO-FLIP
  // =========================================================================
  if (viewModeToggleBtn) {
    viewModeToggleBtn.addEventListener('click', () => {
      isSinglePage = !isSinglePage;
      renderCurrentView();
    });
  }
  if (fontSizeIncBtn) {
    fontSizeIncBtn.addEventListener('click', () => {
      currentFontSizePercent = Math.min(135, currentFontSizePercent + 10);
      document.documentElement.style.setProperty('--reading-font-scale', `${currentFontSizePercent}%`);
      showNotification(`Font size: ${currentFontSizePercent}%`, '🔠');
    });
  }
  if (fontSizeDecBtn) {
    fontSizeDecBtn.addEventListener('click', () => {
      currentFontSizePercent = Math.max(80, currentFontSizePercent - 10);
      document.documentElement.style.setProperty('--reading-font-scale', `${currentFontSizePercent}%`);
      showNotification(`Font size: ${currentFontSizePercent}%`, '🔡');
    });
  }
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      document.body.classList.remove(...themes);
      currentThemeIndex = (currentThemeIndex + 1) % themes.length;
      document.body.classList.add(themes[currentThemeIndex]);
      const names = ['Parchment', 'Paper White', 'Dark Night'];
      showNotification(`Theme: ${names[currentThemeIndex]}`, '🎨');
    });
  }
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    });
  }

  function stopAudioNarration() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    isSpeaking = false;
    if (audioStatusText) audioStatusText.textContent = 'Listen';
    if (bottomAudioBtn) bottomAudioBtn.textContent = 'Audio: Play';
  }
  function toggleAudioNarration() {
    if (!('speechSynthesis' in window)) {
      showNotification('Text-to-speech not supported in this browser.', '🔇');
      return;
    }
    if (isSpeaking) {
      stopAudioNarration();
      return;
    }
    const text = isSinglePage
      ? leftPageEl.innerText
      : `${leftPageEl.innerText}\n${rightPageEl.innerText}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.0;
    utter.onend = stopAudioNarration;
    isSpeaking = true;
    if (audioStatusText) audioStatusText.textContent = 'Stop';
    if (bottomAudioBtn) bottomAudioBtn.textContent = 'Audio: Stop';
    window.speechSynthesis.speak(utter);
  }
  if (audioNarrationBtn) audioNarrationBtn.addEventListener('click', toggleAudioNarration);
  if (bottomAudioBtn) bottomAudioBtn.addEventListener('click', toggleAudioNarration);

  function toggleAutoFlip() {
    isAutoFlip = !isAutoFlip;
    if (autoFlipBtn) autoFlipBtn.textContent = `Auto-Turn: ${isAutoFlip ? 'ON' : 'OFF'}`;
    if (isAutoFlip) {
      autoFlipInterval = setInterval(nextPage, 7000);
    } else {
      clearInterval(autoFlipInterval);
    }
  }
  if (autoFlipBtn) autoFlipBtn.addEventListener('click', toggleAutoFlip);

  // =========================================================================
  // MCQ PRACTICE & EXAMINATION ENGINE
  // =========================================================================
  function getMcqList(bookId) {
    if (!activePack) return [];
    const entry = loadedBooksCache.get(`${activePack.packId}:${bookId}`);
    return entry?.mcqs || [];
  }

  function getMcqsPerTopic() {
    const list = getMcqList(activeBookId);
    const spCount = Math.max(1, spreads.length);
    if (list.length >= 200) return 10;
    return Math.max(1, Math.round(list.length / spCount));
  }

  function getTopicIndexForSpread(spreadIdx) {
    const isMulti = spreads.length >= 40 && getMcqList(activeBookId).length <= 200;
    return isMulti ? Math.floor(spreadIdx / 2) : spreadIdx;
  }

  function renderMcqBookTabs() {
    if (!mcqBookTabs || !activePack) return;
    const booksMeta = activePack.booksMeta || [];
    mcqBookTabs.innerHTML = booksMeta.map((b, idx) => `
      <button class="mcq-tab ${b.id === mcqActiveBook ? 'active' : ''}" data-mcq-book="${escapeHtml(b.id)}">
        <span class="tab-badge ${BOOK_THEME_CLASSES[idx % 5]}">Book ${idx + 1}</span>
        <span class="tab-name">${escapeHtml(b.shortTitle || b.title)} (${b.mcqsCount || 0})</span>
      </button>
    `).join('');

    mcqBookTabs.querySelectorAll('.mcq-tab').forEach(tab => {
      tab.addEventListener('click', () => switchMCQBook(tab.dataset.mcqBook));
    });
  }

  function updateMCQTabs() {
    if (!mcqBookTabs) return;
    mcqBookTabs.querySelectorAll('.mcq-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.mcqBook === mcqActiveBook);
    });
  }

  async function switchMCQBook(bookId) {
    if (!activePack) return;
    await loadBookContent(activePack.packId, bookId);
    mcqActiveBook = bookId;
    mcqCurrentSpreadFilter = 'all';
    mcqCurrentIndex = 0;
    updateMCQTabs();
    populateMCQSpreadFilterSelect();
    populateMCQJumpSelect();
    renderMCQQuestion();
  }

  function populateMCQSpreadFilterSelect() {
    if (!mcqSpreadFilterSelect || !activePack) return;
    const list = getMcqList(mcqActiveBook);
    const bookEntry = loadedBooksCache.get(`${activePack.packId}:${mcqActiveBook}`)?.data || currentBook;
    mcqSpreadFilterSelect.innerHTML = '';

    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = `📚 All ${list.length} Questions (Full Book)`;
    mcqSpreadFilterSelect.appendChild(allOpt);

    const perTopic = list.length >= 200 ? 10 : Math.max(1, Math.round(list.length / Math.max(1, (bookEntry?.spreads || []).length)));
    const topicCount = Math.ceil(list.length / perTopic);

    for (let s = 0; s < topicCount; s++) {
      const opt = document.createElement('option');
      opt.value = s.toString();
      const qStart = s * perTopic + 1;
      const qEnd = Math.min(list.length, (s + 1) * perTopic);
      const title = bookEntry?.tocData?.[s]?.title || `Topic ${s + 1}`;
      opt.textContent = `Spread ${s + 1}: Q${qStart}–Q${qEnd} • ${title}`;
      if (mcqCurrentSpreadFilter === s.toString()) opt.selected = true;
      mcqSpreadFilterSelect.appendChild(opt);
    }
  }

  function populateMCQJumpSelect(filter = '', spreadFilter = null) {
    if (!mcqJumpSelect) return;
    const list = getMcqList(mcqActiveBook);
    mcqJumpSelect.innerHTML = '';
    const cleanFilter = filter.toLowerCase().trim();
    const effectiveSpread = spreadFilter !== null ? spreadFilter : mcqCurrentSpreadFilter;
    const perTopic = list.length >= 200 ? 10 : Math.max(1, Math.round(list.length / Math.max(1, spreads.length)));

    list.forEach((q, idx) => {
      if (effectiveSpread !== 'all') {
        const sIdx = parseInt(effectiveSpread, 10);
        if (Math.floor(idx / perTopic) !== sIdx) return;
      }
      if (cleanFilter && !q.question.toLowerCase().includes(cleanFilter)) return;
      const opt = document.createElement('option');
      opt.value = idx;
      const snippet = q.question.length > 52 ? q.question.slice(0, 52) + '...' : q.question;
      opt.textContent = `Q${q.id || idx + 1}: ${snippet}`;
      if (idx === mcqCurrentIndex) opt.selected = true;
      mcqJumpSelect.appendChild(opt);
    });
  }

  function renderMCQQuestion() {
    const list = getMcqList(mcqActiveBook);
    if (!list.length) {
      if (mcqQText) mcqQText.textContent = 'No MCQs available for this book yet.';
      if (mcqOptionsContainer) mcqOptionsContainer.innerHTML = '';
      return;
    }
    if (mcqCurrentIndex < 0) mcqCurrentIndex = 0;
    if (mcqCurrentIndex >= list.length) mcqCurrentIndex = list.length - 1;

    const q = list[mcqCurrentIndex];
    const ansKey = `${activePack.packId}:${mcqActiveBook}`;
    if (!mcqUserAnswers[ansKey]) mcqUserAnswers[ansKey] = {};
    const userAns = mcqUserAnswers[ansKey][mcqCurrentIndex];

    const perTopic = list.length >= 200 ? 10 : Math.max(1, Math.round(list.length / Math.max(1, spreads.length)));
    const topicIdx = typeof q.spreadId === 'number' ? q.spreadId : Math.floor(mcqCurrentIndex / perTopic);

    if (mcqQuestionCounter) mcqQuestionCounter.textContent = `Question ${mcqCurrentIndex + 1} of ${list.length}`;
    if (mcqQNumber) mcqQNumber.textContent = `Question ${q.id || mcqCurrentIndex + 1}`;
    const bookMeta = activePack.booksMeta.find(b => b.id === mcqActiveBook);
    if (mcqBookPill) mcqBookPill.textContent = bookMeta?.shortTitle || mcqActiveBook;
    if (mcqSpreadSourceBadge) mcqSpreadSourceBadge.textContent = `📍 Spread ${topicIdx + 1} • P. ${topicIdx * 2 + 1}–${topicIdx * 2 + 2}`;
    if (mcqExplSpreadNum) mcqExplSpreadNum.textContent = `Spread ${topicIdx + 1}`;
    if (mcqExplPageRange) mcqExplPageRange.textContent = `${topicIdx * 2 + 1}–${topicIdx * 2 + 2}`;
    if (mcqProgressFill) mcqProgressFill.style.width = `${Math.round(((mcqCurrentIndex + 1) / list.length) * 100)}%`;

    if (mcqQText) mcqQText.textContent = q.question;
    if (mcqJumpSelect) mcqJumpSelect.value = mcqCurrentIndex;

    const letters = ['A', 'B', 'C', 'D'];
    mcqOptionsContainer.innerHTML = (q.options || []).map((opt, oIdx) => {
      let cls = 'mcq-option-btn';
      if (userAns !== undefined) {
        if (mcqMode === 'practice') {
          if (oIdx === q.answer) cls += ' correct';
          else if (oIdx === userAns) cls += ' incorrect';
        } else if (oIdx === userAns) {
          cls += ' selected';
        }
      }
      return `
        <button class="${cls}" data-opt-idx="${oIdx}">
          <span class="opt-letter">${letters[oIdx] || oIdx + 1}</span>
          <span class="opt-text">${escapeHtml(opt)}</span>
        </button>
      `;
    }).join('');

    mcqOptionsContainer.querySelectorAll('.mcq-option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = parseInt(btn.dataset.optIdx, 10);
        mcqUserAnswers[ansKey][mcqCurrentIndex] = chosen;
        updateMCQScoreDisplay();
        renderMCQQuestion();
      });
    });

    if (userAns !== undefined && mcqMode === 'practice') {
      const isCorrect = userAns === q.answer;
      mcqExplanationBox.classList.remove('hidden');
      mcqVerdictBadge.textContent = isCorrect ? '✓ Correct' : '✗ Incorrect';
      mcqVerdictBadge.className = `verdict-pill ${isCorrect ? 'verdict-correct' : 'verdict-wrong'}`;
      mcqExplanationText.textContent = q.explanation || 'Review the corresponding spread notes for details.';
    } else {
      mcqExplanationBox.classList.add('hidden');
    }

    updateMCQScoreDisplay();
  }

  function updateMCQScoreDisplay() {
    const list = getMcqList(mcqActiveBook);
    const ansKey = `${activePack?.packId}:${mcqActiveBook}`;
    const map = mcqUserAnswers[ansKey] || {};
    let attempted = 0;
    let correct = 0;
    for (const [idxStr, chosen] of Object.entries(map)) {
      attempted++;
      const q = list[parseInt(idxStr, 10)];
      if (q && q.answer === chosen) correct++;
    }
    if (mcqScoreCorrect) mcqScoreCorrect.textContent = correct;
    if (mcqScoreAttempted) mcqScoreAttempted.textContent = attempted;
    if (mcqScorePercent) mcqScorePercent.textContent = attempted ? `${Math.round((correct / attempted) * 100)}%` : '0%';
  }

  function openMCQModal() {
    if (!activePack) return;
    mcqActiveBook = activeBookId || 'book1';
    mcqCurrentSpreadFilter = 'all';
    updateMCQTabs();
    populateMCQSpreadFilterSelect();
    populateMCQJumpSelect();
    renderMCQQuestion();
    if (mcqModal) {
      mcqModal.classList.remove('hidden');
      mcqModal.style.display = 'flex';
    }
    document.body.style.overflow = 'hidden';
  }
  function closeMCQModal() {
    if (mcqModal) {
      mcqModal.classList.add('hidden');
      mcqModal.style.display = 'none';
    }
    document.body.style.overflow = '';
  }
  function openMCQForSpread(targetSpreadIdx) {
    if (!activePack) return;
    const sIdx = parseInt(targetSpreadIdx, 10) || 0;
    mcqActiveBook = activeBookId || 'book1';
    const perTopic = getMcqsPerTopic();
    mcqCurrentSpreadFilter = sIdx.toString();
    mcqCurrentIndex = Math.max(0, Math.min(sIdx * perTopic, getMcqList(mcqActiveBook).length - 1));
    updateMCQTabs();
    populateMCQSpreadFilterSelect();
    if (mcqSpreadFilterSelect) mcqSpreadFilterSelect.value = mcqCurrentSpreadFilter;
    populateMCQJumpSelect('', mcqCurrentSpreadFilter);
    renderMCQQuestion();
    if (mcqModal) {
      mcqModal.classList.remove('hidden');
      mcqModal.style.display = 'flex';
    }
    document.body.style.overflow = 'hidden';
  }
  function openMCQForCurrentSpread() {
    openMCQForSpread(getTopicIndexForSpread(currentSpread));
  }
  async function jumpToNotesFromMCQ() {
    const list = getMcqList(mcqActiveBook);
    const q = list[mcqCurrentIndex];
    if (!q) return;
    const perTopic = list.length >= 200 ? 10 : Math.max(1, Math.round(list.length / Math.max(1, spreads.length)));
    const topicIdx = typeof q.spreadId === 'number' ? q.spreadId : Math.floor(mcqCurrentIndex / perTopic);
    closeMCQModal();
    if (activeBookId !== mcqActiveBook) await activateBook(mcqActiveBook, topicIdx);
    else turnToSpread(topicIdx);
  }

  window.openMCQModal = openMCQModal;
  window.openMCQForSpread = openMCQForSpread;
  window.openMCQForCurrentSpread = openMCQForCurrentSpread;

  if (mcqModalBtn) mcqModalBtn.addEventListener('click', openMCQModal);
  if (testSpreadBtn) testSpreadBtn.addEventListener('click', openMCQForCurrentSpread);
  if (closeMcqBtn) closeMcqBtn.addEventListener('click', closeMCQModal);
  if (mcqViewInNotesBtn) mcqViewInNotesBtn.addEventListener('click', jumpToNotesFromMCQ);
  if (mcqExplanationNotesBtn) mcqExplanationNotesBtn.addEventListener('click', jumpToNotesFromMCQ);

  if (mcqPrevBtn) mcqPrevBtn.addEventListener('click', () => { if (mcqCurrentIndex > 0) { mcqCurrentIndex--; renderMCQQuestion(); } });
  if (mcqNextBtn) mcqNextBtn.addEventListener('click', () => {
    const list = getMcqList(mcqActiveBook);
    if (mcqCurrentIndex < list.length - 1) { mcqCurrentIndex++; renderMCQQuestion(); }
  });
  if (mcqRandomBtn) mcqRandomBtn.addEventListener('click', () => {
    const list = getMcqList(mcqActiveBook);
    if (list.length) { mcqCurrentIndex = Math.floor(Math.random() * list.length); renderMCQQuestion(); }
  });
  if (mcqJumpSelect) mcqJumpSelect.addEventListener('change', e => {
    mcqCurrentIndex = parseInt(e.target.value, 10) || 0;
    renderMCQQuestion();
  });
  if (mcqSpreadFilterSelect) mcqSpreadFilterSelect.addEventListener('change', e => {
    mcqCurrentSpreadFilter = e.target.value;
    if (mcqCurrentSpreadFilter !== 'all') {
      const perTopic = getMcqsPerTopic();
      mcqCurrentIndex = parseInt(mcqCurrentSpreadFilter, 10) * perTopic;
    }
    populateMCQJumpSelect(mcqSearchInput?.value || '', mcqCurrentSpreadFilter);
    renderMCQQuestion();
  });
  if (mcqSearchInput) mcqSearchInput.addEventListener('input', e => populateMCQJumpSelect(e.target.value));
  if (mcqResetBtn) mcqResetBtn.addEventListener('click', () => {
    const ansKey = `${activePack?.packId}:${mcqActiveBook}`;
    mcqUserAnswers[ansKey] = {};
    renderMCQQuestion();
    showToast('Progress reset for this book', '🔄');
  });
  if (mcqModePracticeBtn) mcqModePracticeBtn.addEventListener('click', () => {
    mcqMode = 'practice';
    mcqModePracticeBtn.classList.add('active');
    mcqModeTestBtn?.classList.remove('active');
    renderMCQQuestion();
  });
  if (mcqModeTestBtn) mcqModeTestBtn.addEventListener('click', () => {
    mcqMode = 'test';
    mcqModeTestBtn.classList.add('active');
    mcqModePracticeBtn?.classList.remove('active');
    renderMCQQuestion();
  });
  if (mcqFontIncBtn) mcqFontIncBtn.addEventListener('click', () => {
    mcqFontScale = Math.min(1.5, mcqFontScale + 0.1);
    document.documentElement.style.setProperty('--mcq-scale', mcqFontScale);
    if (mcqFontSizeLabel) mcqFontSizeLabel.textContent = `${Math.round(mcqFontScale * 100)}%`;
  });
  if (mcqFontDecBtn) mcqFontDecBtn.addEventListener('click', () => {
    mcqFontScale = Math.max(0.85, mcqFontScale - 0.1);
    document.documentElement.style.setProperty('--mcq-scale', mcqFontScale);
    if (mcqFontSizeLabel) mcqFontSizeLabel.textContent = `${Math.round(mcqFontScale * 100)}%`;
  });

  // =========================================================================
  // KEYBOARD SHORTCUTS
  // =========================================================================
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    const isMcqOpen = mcqModal && !mcqModal.classList.contains('hidden');
    if (e.key === 'Escape') {
      closeMCQModal();
      closeBookshelfModal();
      closeVacancyHubModal();
      closeAllDrawers();
      return;
    }
    if (isMcqOpen) {
      if (e.key === 'ArrowRight') mcqNextBtn?.click();
      else if (e.key === 'ArrowLeft') mcqPrevBtn?.click();
      else if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        const btn = mcqOptionsContainer?.querySelector(`[data-opt-idx="${idx}"]`);
        if (btn) btn.click();
      }
      return;
    }
    if (e.key === 'ArrowRight') nextPage();
    else if (e.key === 'ArrowLeft') prevPage();
    else if (e.altKey && e.key.toLowerCase() === 'q') { e.preventDefault(); openMCQModal(); }
    else if (e.altKey && e.key.toLowerCase() === 'b') { e.preventDefault(); openBookshelfModal(); }
    else if (e.altKey && e.key.toLowerCase() === 'v') { e.preventDefault(); openVacancyHubModal(); }
    else if (e.altKey && e.key.toLowerCase() === 't') { e.preventDefault(); openTocDrawer(); }
    else if (e.altKey && ['1', '2', '3', '4', '5'].includes(e.key)) {
      e.preventDefault();
      const idx = parseInt(e.key, 10) - 1;
      const target = activePack?.booksMeta?.[idx]?.id;
      if (target) activateBook(target, 0);
    }
  });

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  try {
    showLoading('Connecting to Sarkari Hith Study Hub...');
    const packsRes = await fetchJson('/api/study/packs');
    allPacks = packsRes.data || [];

    const params = new URLSearchParams(window.location.search);
    const requestedPack = params.get('pack');
    const requestedBook = params.get('book');

    const initialPackId = (requestedPack && allPacks.some(p => p.packId === requestedPack))
      ? requestedPack
      : (allPacks.find(p => p.packId === 'dsssb-jsa-cyber-forensic')?.packId || allPacks[0]?.packId);

    if (initialPackId) {
      await loadPack(initialPackId, requestedBook, 0);
    } else {
      hideLoading();
      openVacancyHubModal();
    }
  } catch (err) {
    hideLoading();
    showNotification(`Could not initialize Study Hub: ${err.message}`, '⚠️');
  }
});
