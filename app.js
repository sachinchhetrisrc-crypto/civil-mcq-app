/**
 * app.js — Complete Application Controller for Civil MCQ Practice & Mock Test
 * 100% vanilla JavaScript, zero build step, zero external dependencies.
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. Exact Syllabus & Mock Exam Configuration
  //    - Paper A: Civil Engineering (10 Chapters = 50 Marks)
  //    - Paper B: General Awareness & General Ability Test (50 Marks)
  // =========================================================================
  const CIVIL_SYLLABUS = [
    { id: 1, code: '1', paper: 'civil', section: 'Civil Engineering', name: 'Structural Engineering', weight: 5 },
    { id: 2, code: '2', paper: 'civil', section: 'Civil Engineering', name: 'Engineering Survey', weight: 7 },
    { id: 3, code: '3', paper: 'civil', section: 'Civil Engineering', name: 'Construction Materials', weight: 6 },
    { id: 4, code: '4', paper: 'civil', section: 'Civil Engineering', name: 'Concrete Technology', weight: 5 },
    { id: 5, code: '5', paper: 'civil', section: 'Civil Engineering', name: 'Geotechnical Engineering', weight: 6 },
    { id: 6, code: '6', paper: 'civil', section: 'Civil Engineering', name: 'Construction Management', weight: 6 },
    { id: 7, code: '7', paper: 'civil', section: 'Civil Engineering', name: 'Estimating, Costing, Specification and Valuation', weight: 5 },
    { id: 8, code: '8', paper: 'civil', section: 'Civil Engineering', name: 'Engineering Drawing', weight: 4 },
    { id: 9, code: '9', paper: 'civil', section: 'Civil Engineering', name: 'Engineering Economics', weight: 3 },
    { id: 10, code: '10', paper: 'civil', section: 'Civil Engineering', name: 'Professional Practices', weight: 3 }
  ];

  // General Awareness & Contemporary Issues (25 × 1 = 25 Marks across 1.1–1.16)
  // General Reasoning Test (25 × 1 = 25 Marks: 2.1 = 9, 2.2 = 8, 2.3 = 8)
  const GENERAL_SYLLABUS = [
    { id: 101, code: '1.1', paper: 'general', section: 'ga', name: 'Physical, socio-cultural and economic geography and demography of Nepal', weight: 0 },
    { id: 102, code: '1.2', paper: 'general', section: 'ga', name: 'Major natural resources of Nepal', weight: 0 },
    { id: 103, code: '1.3', paper: 'general', section: 'ga', name: 'Geographical diversity, climatic conditions, and livelihood & lifestyle of people', weight: 0 },
    { id: 104, code: '1.4', paper: 'general', section: 'ga', name: 'Notable events and personalities, social, cultural and economic conditions in modern history of Nepal', weight: 0 },
    { id: 105, code: '1.5', paper: 'general', section: 'ga', name: 'Current periodical plan of Nepal', weight: 0 },
    { id: 106, code: '1.6', paper: 'general', section: 'ga', name: 'Information on sustainable development, environment, pollution, climate change, biodiversity, science and technology', weight: 0 },
    { id: 107, code: '1.7', paper: 'general', section: 'ga', name: "Nepal's international affairs and general information on the UNO, SAARC & BIMSTEC", weight: 0 },
    { id: 108, code: '1.8', paper: 'general', section: 'ga', name: 'The Constitution of Nepal (From Part 1 to 5 and Schedules)', weight: 0 },
    { id: 109, code: '1.9', paper: 'general', section: 'ga', name: 'Governance system and Government (Federal, Provincial and Local)', weight: 0 },
    { id: 110, code: '1.10', paper: 'general', section: 'ga', name: 'Provisions of civil service act and regulation relating to constitution of civil service, organisational structure, posts of service, fulfillment of vacancy and code of conduct', weight: 0 },
    { id: 111, code: '1.11', paper: 'general', section: 'ga', name: 'Functional scope of public services', weight: 0 },
    { id: 112, code: '1.12', paper: 'general', section: 'ga', name: 'Public Service Charter', weight: 0 },
    { id: 113, code: '1.13', paper: 'general', section: 'ga', name: 'Concept, objective and importance of public policy', weight: 0 },
    { id: 114, code: '1.14', paper: 'general', section: 'ga', name: 'Fundamentals of management: planning, organizing, directing, controlling, coordinating, decision making, motivation and leadership', weight: 0 },
    { id: 115, code: '1.15', paper: 'general', section: 'ga', name: 'Government planning, budgeting and accounting system', weight: 0 },
    { id: 116, code: '1.16', paper: 'general', section: 'ga', name: 'Major events and current affairs of national and international importance', weight: 0 },
    {
      id: 201, code: '2.1', paper: 'general', section: 'reasoning', name: 'Logical Reasoning', weight: 9,
      topics: 'Verbal Ability, Alphanumeric Series, Reasoning Analogies, Classification, Coding-Decoding, Order & Ranking, Distance & Directions, Analytical and Logical Reasoning, Assertion and Reason, Statement and Conclusion, Input-Output, Venn-diagram'
    },
    {
      id: 202, code: '2.2', paper: 'general', section: 'reasoning', name: 'Numerical Reasoning', weight: 8,
      topics: 'Arithmetic Series, Analogy, Classification, Arithmetical Reasoning, Fraction, Percentage, Ratio, Average, Profit & Loss, Time & Work, Date & Calendar, Data Sufficiency, Data Interpretation & Data Verification'
    },
    {
      id: 203, code: '2.3', paper: 'general', section: 'reasoning', name: 'Spatial Reasoning', weight: 8,
      topics: 'Figure Series, Figure Analogy, Figure Classification, Figure Matrix, Pattern Completion, Embedded Images, Image Formation & Analysis, Mirror and Water Images, Cubes and Dices, Paper Folding & Cutting'
    }
  ];

  const SYLLABUS = [...CIVIL_SYLLABUS, ...GENERAL_SYLLABUS];
  const GA_COMBINED_WEIGHT = 25;

  const TOTAL_MOCK_MARKS = 50;
  const MOCK_DURATION_SECONDS = 40 * 60; // 40:00
  const ADD_WRITER_SENTINEL = '__ADD_NEW_WRITER__';

  const SAMPLE_MCQ_TEXT = `1. The SI unit of modulus of elasticity (Young's modulus) is:
A) N/m
B) N/m²
C) N·m
D) kg/m
Answer: B
Explanation: Young's modulus is the ratio of stress (N/m²) to dimensionless strain.

2. In chain surveying, the tie line is used to:
A) Measure the main length of the survey area
B) Check the accuracy of the framework
C) Locate interior details accurately
D) Set out right angles
Answer: C
Explanation: Tie lines join subsidiary stations to take offsets to interior features.

3. The most common ingredient in Ordinary Portland Cement (OPC) is:
A) Silica
B) Alumina
C) Lime (CaO)
D) Iron oxide
Answer: C
Explanation: Lime constitutes roughly 60–67% of OPC composition.`;

  // =========================================================================
  // 2. Application State
  // =========================================================================
  const state = {
    questions: [],
    writers: [],
    testSessions: [],
    wrongLog: [],
    mockHistory: [],
    activeTab: 'upload',
    overviewPaper: 'civil',
    matrixPaper: 'civil',
    mockPaper: 'civil',
    selectedFiles: [],
    staging: {
      chapterId: null,
      writerId: null,
      writerName: '',
      newItems: [],
      duplicates: [],
      errors: [],
      activeStageTab: 'new'
    },
    activePractice: null, // { mode, mountId, chapterId, writerId, writerName, testNumber, questions, answers, sessionId, existingOverwriteId }
    activeMock: null,     // { questions, answers, startedAt, remainingSeconds, timerId, submitted }
    lastMockReport: null, // mockHistory record shown in report view
    reportFilter: 'all',
    toastTimer: null
  };

  // =========================================================================
  // 3. Utility Helpers
  // =========================================================================
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getChapterById(id) {
    return SYLLABUS.find((c) => c.id === Number(id)) || { id: Number(id), name: `Chapter ${id}`, weight: 0 };
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatMMSS(totalSeconds) {
    const sec = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function showToast(msg, duration = 2600) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, duration);
  }

  function setUploadStatus(msg, type = 'info') {
    const el = $('uploadStatusMsg');
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    el.className = `status-msg ${type}`;
    el.textContent = msg;
  }

  // =========================================================================
  // 4. Data Loading & Theme Persistence
  // =========================================================================
  async function reloadAllData() {
    const [questions, writers, testSessions, wrongLog, mockHistory] = await Promise.all([
      CivilDB.getQuestions(),
      CivilDB.getWriters(),
      CivilDB.getTestSessions(),
      CivilDB.getWrongLog(),
      CivilDB.getMockHistory()
    ]);

    state.questions = questions;
    state.writers = writers;
    state.testSessions = testSessions;
    state.wrongLog = wrongLog;
    state.mockHistory = mockHistory;

    renderAllViews();
  }

  async function initTheme() {
    const saved = await CivilDB.getSetting('theme', null);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(theme);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('themeIcon').textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  async function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    await CivilDB.setSetting('theme', next);
  }

  // =========================================================================
  // 5. Navigation & Dropdown Population
  // =========================================================================
  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });

    // Refresh contextual hints when switching tabs
    if (tabName === 'chapter') updateChapterSetupHints();
    if (tabName === 'writer') {
      updateWriterSetupHints();
      renderWriterMatrix();
    }
    if (tabName === 'mock') renderMockReadiness();
    if (tabName === 'wrong') renderWrongBank();
    if (tabName === 'history') renderHistory();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function populateChapterSelect(selectEl, includeAll = false, preserveValue = true) {
    if (!selectEl) return;
    const prev = preserveValue ? selectEl.value : '';
    let html = includeAll ? '<option value="all">All Chapters / Topics</option>' : '';

    html += '<optgroup label="Civil Engineering (10 Chapters · 50 Marks)">';
    for (const ch of CIVIL_SYLLABUS) {
      html += `<option value="${ch.id}">${ch.code}. ${escapeHtml(ch.name)} (${ch.weight} ${ch.weight === 1 ? 'mark' : 'marks'})</option>`;
    }
    html += '</optgroup>';

    html += '<optgroup label="1. General Awareness &amp; Contemporary Issues (25 Marks total)">';
    for (const ch of GENERAL_SYLLABUS.filter((c) => c.section === 'ga')) {
      const shortName = ch.name.length > 78 ? ch.name.slice(0, 75) + '…' : ch.name;
      html += `<option value="${ch.id}">${ch.code} ${escapeHtml(shortName)}</option>`;
    }
    html += '</optgroup>';

    html += '<optgroup label="2. General Reasoning Test (25 Marks total)">';
    for (const ch of GENERAL_SYLLABUS.filter((c) => c.section === 'reasoning')) {
      html += `<option value="${ch.id}">${ch.code} ${escapeHtml(ch.name)} (${ch.weight} marks)</option>`;
    }
    html += '</optgroup>';

    selectEl.innerHTML = html;
    if (preserveValue && prev && Array.from(selectEl.options).some((o) => o.value === prev)) {
      selectEl.value = prev;
    }
  }

  function getWriterCategory(writer) {
    return writer && writer.category === 'general' ? 'general' : 'civil';
  }

  function populateWriterSelect(selectEl, { includeAll = false, includeAddNew = false, preserveValue = true } = {}) {
    if (!selectEl) return;
    const prev = preserveValue ? selectEl.value : '';
    let html = includeAll ? '<option value="all">All Writers</option>' : '';

    const technicalWriters = state.writers.filter((w) => getWriterCategory(w) === 'civil');
    const generalWriters = state.writers.filter((w) => getWriterCategory(w) === 'general');

    if (technicalWriters.length > 0) {
      html += '<optgroup label="Technical Section (Civil Engineering)">';
      for (const w of technicalWriters) {
        html += `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)}</option>`;
      }
      html += '</optgroup>';
    }

    if (generalWriters.length > 0) {
      html += '<optgroup label="General Section (GK &amp; General Ability)">';
      for (const w of generalWriters) {
        html += `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)}</option>`;
      }
      html += '</optgroup>';
    }

    if (includeAddNew) {
      html += `<option value="${ADD_WRITER_SENTINEL}">+ Add New Writer...</option>`;
    }
    selectEl.innerHTML = html;
    if (preserveValue && prev && prev !== ADD_WRITER_SENTINEL && Array.from(selectEl.options).some((o) => o.value === prev)) {
      selectEl.value = prev;
    }
  }

  function renderAllViews() {
    $('bankCountBadge').textContent = `${state.questions.length} Qs`;

    // Dropdowns
    populateChapterSelect($('uploadChapterSelect'));
    populateChapterSelect($('clearChapterSelect'));
    populateChapterSelect($('chPracticeSelect'));
    populateChapterSelect($('wrPracticeChapterSelect'));
    populateChapterSelect($('wrongFilterChapter'), true);

    populateWriterSelect($('uploadWriterSelect'), { includeAddNew: true });
    populateWriterSelect($('clearWriterSelect'));
    populateWriterSelect($('wrPracticeWriterSelect'));
    populateWriterSelect($('wrongFilterWriter'), true);

    renderWriterManager();
    renderBankOverview();
    updateChapterSetupHints();
    updateWriterSetupHints();
    renderWriterMatrix();
    renderMockReadiness();
    renderWrongBank();
    renderHistory();
  }

  // =========================================================================
  // 6. Upload / Bank Management
  // =========================================================================
  function renderWriterManager() {
    const container = $('writerManagerList');
    if (state.writers.length === 0) {
      container.innerHTML = '<span class="muted-text">No writers yet. Click <strong>+ Add Writer</strong> to add one.</span>';
      return;
    }

    const counts = new Map();
    for (const q of state.questions) {
      counts.set(q.writerId, (counts.get(q.writerId) || 0) + 1);
    }

    const renderGroup = (title, list, badgeClass) => {
      if (list.length === 0) {
        return `
          <div class="writer-section-group">
            <div class="writer-section-title">${escapeHtml(title)} <span class="muted-text">(0)</span></div>
            <div class="muted-text" style="font-size:0.8rem;">No writers in this section yet.</div>
          </div>
        `;
      }
      const itemsHtml = list
        .map((w) => {
          const cnt = counts.get(w.id) || 0;
          return `
            <div class="writer-item-row">
              <div class="writer-item-info">
                <span class="writer-item-name">${escapeHtml(w.name)}</span>
                <span class="tag ${badgeClass} writer-item-count">${cnt} ${cnt === 1 ? 'Q' : 'Qs'}</span>
              </div>
              <button type="button" class="btn btn-danger-outline btn-xs" data-delete-writer="${escapeHtml(w.id)}" title="Delete writer ${escapeHtml(w.name)}" aria-label="Delete writer ${escapeHtml(w.name)}">Delete</button>
            </div>
          `;
        })
        .join('');
      return `
        <div class="writer-section-group">
          <div class="writer-section-title">${escapeHtml(title)} <span class="muted-text">(${list.length})</span></div>
          <div class="writer-item-list">${itemsHtml}</div>
        </div>
      `;
    };

    const technicalWriters = state.writers.filter((w) => getWriterCategory(w) === 'civil');
    const generalWriters = state.writers.filter((w) => getWriterCategory(w) === 'general');

    container.innerHTML =
      renderGroup('Technical Section (Civil Engineering)', technicalWriters, 'tag-teal') +
      renderGroup('General Section (GK & General Ability)', generalWriters, 'tag-slate');

    container.querySelectorAll('[data-delete-writer]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const writerId = btn.dataset.deleteWriter;
        const w = state.writers.find((x) => x.id === writerId);
        if (!w) return;
        const qCount = counts.get(writerId) || 0;
        const msg = qCount > 0
          ? `Delete writer "${w.name}"?\n\nThis writer has ${qCount} question(s). Click OK to remove the writer label while keeping those questions (or use "Clear Writer Qs" first if you also want to delete the questions).`
          : `Delete writer "${w.name}"?`;
        if (!confirm(msg)) return;
        await CivilDB.deleteWriter(writerId, false);
        showToast(`Deleted writer: ${w.name}`);
        await reloadAllData();
      });
    });
  }

  function renderBankOverview() {
    const tbody = $('bankOverviewTbody');
    const countsByCh = new Map();
    for (const q of state.questions) {
      countsByCh.set(Number(q.chapterId), (countsByCh.get(Number(q.chapterId)) || 0) + 1);
    }

    if (state.overviewPaper === 'general') {
      const gaTopics = GENERAL_SYLLABUS.filter((c) => c.section === 'ga');
      const reasoningTopics = GENERAL_SYLLABUS.filter((c) => c.section === 'reasoning');
      const gaTotalAvail = gaTopics.reduce((sum, c) => sum + (countsByCh.get(c.id) || 0), 0);
      const gaDeficit = Math.max(0, GA_COMBINED_WEIGHT - gaTotalAvail);

      const gaHeaderRow = `
        <tr style="background:var(--bg-subtle);">
          <td><strong>1</strong></td>
          <td><strong>General Awareness and Contemporary Issues</strong> <span class="muted-text">(1.1–1.16 combined pool)</span></td>
          <td class="num"><strong>25</strong></td>
          <td class="num"><strong>${gaTotalAvail}</strong></td>
          <td>${gaDeficit === 0 ? '<span class="tag tag-green">Ready</span>' : `<span class="tag tag-amber">Need ${gaDeficit} more</span>`}</td>
        </tr>
      `;
      const gaRows = gaTopics.map((ch) => {
        const avail = countsByCh.get(ch.id) || 0;
        return `
          <tr>
            <td>${escapeHtml(ch.code)}</td>
            <td>${escapeHtml(ch.name)}</td>
            <td class="num"><span class="muted-text">Pool (25)</span></td>
            <td class="num"><strong>${avail}</strong></td>
            <td>${avail > 0 ? '<span class="tag tag-slate">Active</span>' : '<span class="muted-text">Empty</span>'}</td>
          </tr>
        `;
      }).join('');

      const reHeaderRow = `
        <tr style="background:var(--bg-subtle);">
          <td><strong>2</strong></td>
          <td><strong>General Reasoning Test</strong> <span class="muted-text">(2.1 + 2.2 + 2.3)</span></td>
          <td class="num"><strong>25</strong></td>
          <td class="num"><strong>${reasoningTopics.reduce((s, c) => s + (countsByCh.get(c.id) || 0), 0)}</strong></td>
          <td><span class="tag tag-teal">Section</span></td>
        </tr>
      `;
      const reRows = reasoningTopics.map((ch) => {
        const avail = countsByCh.get(ch.id) || 0;
        const deficit = Math.max(0, ch.weight - avail);
        const statusHtml = deficit === 0
          ? '<span class="tag tag-green">Ready</span>'
          : `<span class="tag tag-amber">Need ${deficit} more</span>`;
        return `
          <tr>
            <td><strong>${escapeHtml(ch.code)}</strong></td>
            <td>
              <strong>${escapeHtml(ch.name)}</strong>
              ${ch.topics ? `<div class="muted-text" style="font-size:0.78rem;margin-top:0.15rem;">${escapeHtml(ch.topics)}</div>` : ''}
            </td>
            <td class="num">${ch.weight}</td>
            <td class="num"><strong>${avail}</strong></td>
            <td>${statusHtml}</td>
          </tr>
        `;
      }).join('');

      tbody.innerHTML = gaHeaderRow + gaRows + reHeaderRow + reRows;
      const totalGeneral = gaTotalAvail + reasoningTopics.reduce((s, c) => s + (countsByCh.get(c.id) || 0), 0);
      $('totalBankStatsText').textContent = `${totalGeneral} General/Reasoning Qs · ${state.questions.length} total in bank`;
      return;
    }

    let readyChapters = 0;
    let civilTotal = 0;
    tbody.innerHTML = CIVIL_SYLLABUS.map((ch) => {
      const avail = countsByCh.get(ch.id) || 0;
      civilTotal += avail;
      const deficit = Math.max(0, ch.weight - avail);
      if (deficit === 0) readyChapters++;
      const statusHtml = deficit === 0
        ? '<span class="tag tag-green">Ready</span>'
        : `<span class="tag tag-amber">Need ${deficit} more</span>`;

      return `
        <tr>
          <td><strong>${ch.code}</strong></td>
          <td>${escapeHtml(ch.name)}</td>
          <td class="num">${ch.weight}</td>
          <td class="num"><strong>${avail}</strong></td>
          <td>${statusHtml}</td>
        </tr>
      `;
    }).join('');

    $('totalBankStatsText').textContent = `${civilTotal} Civil Qs · ${readyChapters}/10 mock-ready (${state.questions.length} total in bank)`;
  }

  function openInlineAddWriterBox({ scrollToBox = false } = {}) {
    const box = $('inlineAddWriterBox');
    box.classList.remove('hidden');

    // Auto-select section based on currently selected upload chapter
    const chId = Number($('uploadChapterSelect').value);
    const ch = SYLLABUS.find((c) => c.id === chId);
    if (ch && $('newWriterSectionSelect')) {
      $('newWriterSectionSelect').value = ch.paper === 'general' ? 'general' : 'civil';
    }

    if (scrollToBox) {
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    $('newWriterNameInput').focus();
  }

  async function handleSaveNewWriter() {
    const nameInput = $('newWriterNameInput');
    const bookInput = $('newWriterBookInput');
    const sectionSelect = $('newWriterSectionSelect');

    const name = nameInput.value.trim();
    const bookName = bookInput ? bookInput.value.trim() : '';
    const category = sectionSelect && sectionSelect.value === 'general' ? 'general' : 'civil';

    if (!name) {
      showToast('Please enter a writer name.');
      nameInput.focus();
      return;
    }

    try {
      const { writer, existed } = await CivilDB.addWriter(name, { category, bookName });
      nameInput.value = '';
      if (bookInput) bookInput.value = '';
      $('inlineAddWriterBox').classList.add('hidden');
      await reloadAllData();
      $('uploadWriterSelect').value = writer.id;
      const secLabel = category === 'general' ? 'General Section' : 'Technical Section';
      showToast(existed ? `Selected existing writer: ${writer.name}` : `Added to ${secLabel}: ${writer.name}`);
    } catch (err) {
      showToast(err.message);
    }
  }

  function updateSelectedFilesUI(files) {
    state.selectedFiles = Array.from(files || []);
    const btn = $('parseFilesBtn');
    const summary = $('selectedFilesSummary');
    if (state.selectedFiles.length === 0) {
      btn.disabled = true;
      summary.textContent = 'No files selected';
    } else {
      btn.disabled = false;
      const names = state.selectedFiles.map((f) => f.name).join(', ');
      summary.textContent = `${state.selectedFiles.length} file(s): ${names}`;
    }
  }

  function getUploadMeta() {
    const chapterId = Number($('uploadChapterSelect').value);
    const writerId = $('uploadWriterSelect').value;
    if (!SYLLABUS.some((c) => c.id === chapterId)) {
      throw new Error('Please select a valid target Chapter / Topic.');
    }
    if (!writerId || writerId === ADD_WRITER_SENTINEL) {
      throw new Error('Please select a valid Writer / Book before parsing.');
    }
    const writer = state.writers.find((w) => w.id === writerId);
    if (!writer) throw new Error('Selected writer not found.');
    return { chapterId, writerId: writer.id, writerName: writer.name };
  }

  async function parseSelectedFiles() {
    setUploadStatus('', 'info');
    let meta;
    try {
      meta = getUploadMeta();
    } catch (err) {
      setUploadStatus(err.message, 'error');
      return;
    }

    if (state.selectedFiles.length === 0) {
      setUploadStatus('Please select one or more .docx, .pdf, or .txt files.', 'error');
      return;
    }

    const btn = $('parseFilesBtn');
    btn.disabled = true;
    btn.textContent = 'Parsing files...';

    const allNew = [];
    const allDups = [];
    const allErrors = [];
    let runningExisting = state.questions.slice();
    const batchErrors = [];

    try {
      for (const file of state.selectedFiles) {
        const lower = file.name.toLowerCase();
        if (lower.endsWith('.doc') && !lower.endsWith('.docx')) {
          batchErrors.push(`${file.name}: Legacy .doc format is not supported. Save it as .docx in Word/LibreOffice first.`);
          continue;
        }

        let extractedText = '';
        try {
          if (lower.endsWith('.docx')) {
            extractedText = await CivilParsers.extractTextFromDocx(file);
          } else if (lower.endsWith('.pdf')) {
            extractedText = await CivilParsers.extractTextFromPdf(file);
          } else if (lower.endsWith('.txt')) {
            extractedText = await file.text();
          } else {
            batchErrors.push(`${file.name}: Unsupported extension. Use .docx, .pdf, or .txt.`);
            continue;
          }
        } catch (err) {
          batchErrors.push(`${file.name}: ${err.message}`);
          continue;
        }

        const parsed = CivilParsers.parseMcqText(extractedText);
        parsed.errors.forEach((e) => allErrors.push({ ...e, sourceFile: file.name }));

        const classified = CivilParsers.classifyForStaging(parsed.questions, runningExisting, {
          ...meta,
          sourceFile: file.name,
          importedAt: new Date().toISOString()
        });

        allNew.push(...classified.newItems);
        allDups.push(...classified.duplicates);
        // Track new items so duplicates across two selected files in the same upload are caught too
        classified.newItems.forEach((ni) => runningExisting.push({ ...ni.incoming, id: ni.stagingId }));
      }

      if (batchErrors.length > 0) {
        batchErrors.forEach((msg) => allErrors.unshift({ blockIndex: 0, qNum: 'FILE', snippet: msg, reason: 'File extraction failed' }));
      }

      if (allNew.length === 0 && allDups.length === 0 && allErrors.length === 0) {
        setUploadStatus('No questions were detected in the selected file(s). Try the Paste Raw Text fallback.', 'error');
        return;
      }

      if (batchErrors.length > 0 && allNew.length === 0 && allDups.length === 0) {
        setUploadStatus(batchErrors.join(' | '), 'error');
        return;
      }

      openStagingModal(meta, allNew, allDups, allErrors);
    } finally {
      btn.disabled = state.selectedFiles.length === 0;
      btn.textContent = 'Parse Selected Files & Review';
    }
  }

  function parseRawTextFallback() {
    setUploadStatus('', 'info');
    let meta;
    try {
      meta = getUploadMeta();
    } catch (err) {
      setUploadStatus(err.message, 'error');
      return;
    }

    const raw = $('rawTextInput').value.trim();
    if (!raw) {
      setUploadStatus('Please paste some MCQ text first.', 'error');
      return;
    }

    const parsed = CivilParsers.parseMcqText(raw);
    const errors = parsed.errors.map((e) => ({ ...e, sourceFile: 'Pasted Text' }));
    const classified = CivilParsers.classifyForStaging(parsed.questions, state.questions, {
      ...meta,
      sourceFile: 'Pasted Text',
      importedAt: new Date().toISOString()
    });

    openStagingModal(meta, classified.newItems, classified.duplicates, errors);
  }

  // =========================================================================
  // 7. Staging / Duplicate Review Modal
  // =========================================================================
  function openStagingModal(meta, newItems, duplicates, errors) {
    state.staging = {
      chapterId: meta.chapterId,
      writerId: meta.writerId,
      writerName: meta.writerName,
      newItems,
      duplicates,
      errors,
      activeStageTab: newItems.length > 0 ? 'new' : (duplicates.length > 0 ? 'dups' : 'errors')
    };

    const ch = getChapterById(meta.chapterId);
    $('stagingMetaText').textContent = `Target: Ch ${ch.id} (${ch.name}) · Writer: ${meta.writerName}`;
    $('stageNewCount').textContent = newItems.length;
    $('stageDupCount').textContent = duplicates.length;
    $('stageErrCount').textContent = errors.length;

    $('stagingModal').classList.remove('hidden');
    renderStagingTab();
  }

  function closeStagingModal() {
    $('stagingModal').classList.add('hidden');
  }

  function renderStagingTab() {
    const tab = state.staging.activeStageTab;
    document.querySelectorAll('.stage-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.stage === tab);
    });
    $('stageBulkBar').classList.toggle('hidden', tab !== 'dups' || state.staging.duplicates.length === 0);

    const body = $('stagingBody');

    if (tab === 'new') {
      if (state.staging.newItems.length === 0) {
        body.innerHTML = '<div class="empty-state">No brand-new questions in this batch.</div>';
      } else {
        body.innerHTML = state.staging.newItems.map((item, idx) => {
          const q = item.incoming;
          return `
            <div class="stage-card">
              <div class="question-header">
                <label class="checkbox-label">
                  <input type="checkbox" data-stage-new-idx="${idx}" ${item.include ? 'checked' : ''} />
                  <strong>#${idx + 1} · ${escapeHtml(q.sourceFile)}</strong>
                </label>
                <span class="tag tag-green">Ans: ${escapeHtml(q.correctAnswer)}</span>
              </div>
              <p class="q-text" style="margin-bottom:0.4rem;">${escapeHtml(q.text)}</p>
              <div class="muted-text">
                A) ${escapeHtml(q.options.A)} &nbsp;|&nbsp;
                B) ${escapeHtml(q.options.B)} &nbsp;|&nbsp;
                C) ${escapeHtml(q.options.C)} &nbsp;|&nbsp;
                D) ${escapeHtml(q.options.D)}
              </div>
              ${q.explanation ? `<div class="muted-text" style="margin-top:0.25rem;"><em>Exp: ${escapeHtml(q.explanation)}</em></div>` : ''}
            </div>
          `;
        }).join('');

        body.querySelectorAll('[data-stage-new-idx]').forEach((chk) => {
          chk.addEventListener('change', () => {
            const idx = Number(chk.dataset.stageNewIdx);
            state.staging.newItems[idx].include = chk.checked;
            updateStagingCommitSummary();
          });
        });
      }
    } else if (tab === 'dups') {
      if (state.staging.duplicates.length === 0) {
        body.innerHTML = '<div class="empty-state">No duplicates detected. Everything is unique!</div>';
      } else {
        body.innerHTML = state.staging.duplicates.map((dup, idx) => {
          const matchBadge = dup.similarity === 100
            ? '<span class="tag tag-red">Exact 100%</span>'
            : `<span class="tag tag-amber">Near ${dup.similarity}%</span>`;
          const canUpdate = Boolean(dup.existing && dup.existing.id);

          return `
            <div class="stage-card">
              <div class="question-header">
                <strong>Duplicate #${idx + 1} (${escapeHtml(dup.incoming.sourceFile)})</strong>
                ${matchBadge}
              </div>
              <div class="compare-grid">
                <div class="compare-col">
                  <div class="tag tag-slate" style="margin-bottom:0.3rem;">Existing in Bank</div>
                  <p style="margin-bottom:0.3rem;"><strong>${escapeHtml(dup.existing.text)}</strong></p>
                  <div class="muted-text">
                    A) ${escapeHtml(dup.existing.options.A)} | B) ${escapeHtml(dup.existing.options.B)} |
                    C) ${escapeHtml(dup.existing.options.C)} | D) ${escapeHtml(dup.existing.options.D)}
                  </div>
                  <div class="muted-text" style="margin-top:0.25rem;">
                    Ans: <strong>${escapeHtml(dup.existing.correctAnswer)}</strong> · Ch ${dup.existing.chapterId} · ${escapeHtml(dup.existing.writerName || 'Unknown')}
                  </div>
                </div>
                <div class="compare-col">
                  <div class="tag tag-teal" style="margin-bottom:0.3rem;">Incoming</div>
                  <p style="margin-bottom:0.3rem;"><strong>${escapeHtml(dup.incoming.text)}</strong></p>
                  <div class="muted-text">
                    A) ${escapeHtml(dup.incoming.options.A)} | B) ${escapeHtml(dup.incoming.options.B)} |
                    C) ${escapeHtml(dup.incoming.options.C)} | D) ${escapeHtml(dup.incoming.options.D)}
                  </div>
                  <div class="muted-text" style="margin-top:0.25rem;">
                    Ans: <strong>${escapeHtml(dup.incoming.correctAnswer)}</strong> · Ch ${dup.incoming.chapterId} · ${escapeHtml(dup.incoming.writerName)}
                  </div>
                </div>
              </div>
              <div class="dup-actions">
                <label><input type="radio" name="dup-act-${idx}" value="skip" ${dup.action === 'skip' ? 'checked' : ''} /> Skip</label>
                ${canUpdate ? `<label><input type="radio" name="dup-act-${idx}" value="update" ${dup.action === 'update' ? 'checked' : ''} /> Update Existing</label>` : ''}
                <label><input type="radio" name="dup-act-${idx}" value="keep" ${dup.action === 'keep' ? 'checked' : ''} /> Keep Both</label>
              </div>
            </div>
          `;
        }).join('');

        state.staging.duplicates.forEach((dup, idx) => {
          body.querySelectorAll(`input[name="dup-act-${idx}"]`).forEach((radio) => {
            radio.addEventListener('change', () => {
              state.staging.duplicates[idx].action = radio.value;
              updateStagingCommitSummary();
            });
          });
        });
      }
    } else {
      if (state.staging.errors.length === 0) {
        body.innerHTML = '<div class="empty-state">Zero parse errors!</div>';
      } else {
        body.innerHTML = state.staging.errors.map((err) => `
          <div class="stage-card" style="border-color: var(--danger-border);">
            <div class="question-header">
              <strong>${escapeHtml(err.sourceFile || 'Input')} · Block ${escapeHtml(err.qNum || err.blockIndex)}</strong>
              <span class="tag tag-red">Parse Error</span>
            </div>
            <p style="margin-bottom:0.25rem; color: var(--danger);"><strong>Reason:</strong> ${escapeHtml(err.reason)}</p>
            <p class="muted-text">${escapeHtml(err.snippet)}</p>
          </div>
        `).join('');
      }
    }

    updateStagingCommitSummary();
  }

  function updateStagingCommitSummary() {
    const newCount = state.staging.newItems.filter((i) => i.include).length;
    const updCount = state.staging.duplicates.filter((d) => d.action === 'update' && d.existing?.id).length;
    const keepCount = state.staging.duplicates.filter((d) => d.action === 'keep').length;
    const skipCount = state.staging.duplicates.filter((d) => d.action === 'skip').length;
    $('stagingCommitSummary').textContent = `Will add ${newCount + keepCount} new · update ${updCount} · skip ${skipCount}`;
  }

  async function commitStaging() {
    const toSave = [];
    let added = 0;
    let updated = 0;

    for (const item of state.staging.newItems) {
      if (!item.include) continue;
      toSave.push({
        id: CivilDB.generateId('q'),
        ...item.incoming
      });
      added++;
    }

    for (const dup of state.staging.duplicates) {
      if (dup.action === 'keep') {
        toSave.push({
          id: CivilDB.generateId('q'),
          ...dup.incoming
        });
        added++;
      } else if (dup.action === 'update' && dup.existing?.id) {
        toSave.push({
          ...dup.existing,
          ...dup.incoming,
          id: dup.existing.id,
          updatedAt: new Date().toISOString()
        });
        updated++;
      }
    }

    if (toSave.length === 0) {
      showToast('Nothing selected to commit.');
      closeStagingModal();
      return;
    }

    await CivilDB.putMany('questions', toSave);
    closeStagingModal();
    $('fileUploadInput').value = '';
    updateSelectedFilesUI([]);
    $('rawTextInput').value = '';
    setUploadStatus(`Committed ${added} new question(s) and updated ${updated} existing question(s).`, 'success');
    showToast(`Saved ${added} new, ${updated} updated!`);
    await reloadAllData();
  }

  // =========================================================================
  // 8. Export / Import JSON & Safe Clear Controls
  // =========================================================================
  async function handleExportJson() {
    const payload = await CivilDB.exportAllData();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `civil-mcq-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('JSON backup downloaded!');
  }

  async function handleImportJsonFile(file, mode) {
    if (!file) return;
    if (mode === 'replace') {
      const ok = confirm('Restore (Replace All) will ERASE your current local questions, history, and wrong logs on this device and replace them with the backup file. Continue?');
      if (!ok) return;
    }
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      const counts = await CivilDB.importAllData(payload, mode);
      showToast(`${mode === 'replace' ? 'Restored' : 'Merged'} ${counts.questions || 0} Qs, ${counts.writers || 0} writers, ${counts.mockHistory || 0} mocks.`);
      await reloadAllData();
    } catch (err) {
      alert(`Import failed: ${err.message}`);
    }
  }

  // =========================================================================
  // 9. Chapter-Wise & By-Writer Practice Runners (Instant Feedback)
  // =========================================================================
  function getExistingSession(mode, chapterId, testNumber, writerId = null) {
    return state.testSessions.find((s) =>
      s.mode === mode &&
      Number(s.chapterId) === Number(chapterId) &&
      Number(s.testNumber) === Number(testNumber) &&
      (mode !== 'writer' || s.writerId === writerId)
    ) || null;
  }

  function updateChapterSetupHints() {
    const chId = Number($('chPracticeSelect').value);
    const testNum = Number($('chTestNumberInput').value) || 1;
    const avail = state.questions.filter((q) => Number(q.chapterId) === chId).length;
    $('chAvailableHint').textContent = `${avail} question(s) available (all writers combined)`;

    const existing = getExistingSession('chapter', chId, testNum);
    const warnEl = $('chExistingTestWarning');
    if (existing) {
      warnEl.classList.remove('hidden');
      warnEl.innerHTML = `<strong>Warning:</strong> Test #${testNum} already exists for Chapter ${chId} (${existing.score}/${existing.total} on ${escapeHtml(formatDateTime(existing.timestamp))}). Starting will overwrite Test #${testNum}, or pick a new Test Number (suggested: <strong>${testNum + 1}</strong>).`;
    } else {
      warnEl.classList.add('hidden');
    }
  }

  function updateWriterSetupHints() {
    const writerId = $('wrPracticeWriterSelect').value;
    const chId = Number($('wrPracticeChapterSelect').value);
    const testNum = Number($('wrTestNumberInput').value) || 1;
    const avail = state.questions.filter((q) => Number(q.chapterId) === chId && q.writerId === writerId).length;
    $('wrAvailableHint').textContent = `${avail} question(s) for this Writer & Chapter`;

    const existing = getExistingSession('writer', chId, testNum, writerId);
    const warnEl = $('wrExistingTestWarning');
    if (existing) {
      warnEl.classList.remove('hidden');
      warnEl.innerHTML = `<strong>Warning:</strong> Test #${testNum} already exists for <strong>${escapeHtml(existing.writerName)}</strong> in Chapter ${chId} (${existing.score}/${existing.total}). Starting will overwrite it, or choose a new number (suggested: <strong>${testNum + 1}</strong>).`;
    } else {
      warnEl.classList.add('hidden');
    }
  }

  function renderWriterMatrix() {
    const thead = $('writerMatrixThead');
    const tbody = $('writerMatrixTbody');

    const writerHeaders = state.writers.map((w) => {
      const short = w.name.length > 26 ? w.name.slice(0, 24) + '…' : w.name;
      return `<th class="num" title="${escapeHtml(w.name)}">${escapeHtml(short)}</th>`;
    }).join('');
    thead.innerHTML = `<tr><th>Chapter / Topic</th><th class="num">Weight</th>${writerHeaders}<th class="num">Total</th></tr>`;

    const matrix = new Map();
    for (const q of state.questions) {
      const key = `${q.chapterId}|${q.writerId}`;
      matrix.set(key, (matrix.get(key) || 0) + 1);
    }

    const rowsList = state.matrixPaper === 'general' ? GENERAL_SYLLABUS : CIVIL_SYLLABUS;
    tbody.innerHTML = rowsList.map((ch) => {
      let rowTotal = 0;
      const cells = state.writers.map((w) => {
        const cnt = matrix.get(`${ch.id}|${w.id}`) || 0;
        rowTotal += cnt;
        return `<td class="num">${cnt > 0 ? `<strong>${cnt}</strong>` : '<span class="muted-text">0</span>'}</td>`;
      }).join('');
      const wtLabel = ch.weight > 0 ? ch.weight : (ch.section === 'ga' ? 'Pool' : '—');
      return `<tr><td>${escapeHtml(ch.code)}. ${escapeHtml(ch.name)}</td><td class="num">${wtLabel}</td>${cells}<td class="num"><strong>${rowTotal}</strong></td></tr>`;
    }).join('');
  }

  function startPracticeSession({ mode, chapterId, writerId = null, testNumber = 1, shuffle = true, maxCount = 0, customQuestions = null, mountId }) {
    let pool;
    let writerName = 'All Writers';

    if (customQuestions) {
      pool = customQuestions.slice();
    } else if (mode === 'writer') {
      const w = state.writers.find((x) => x.id === writerId);
      writerName = w ? w.name : 'Unknown Writer';
      pool = state.questions.filter((q) => Number(q.chapterId) === Number(chapterId) && q.writerId === writerId);
    } else {
      pool = state.questions.filter((q) => Number(q.chapterId) === Number(chapterId));
    }

    if (pool.length === 0) {
      showToast('No questions available for this selection yet. Upload some first!');
      return;
    }

    if (shuffle) pool = shuffleArray(pool);
    if (maxCount > 0 && maxCount < pool.length) pool = pool.slice(0, maxCount);

    const existing = mode === 'retry' ? null : getExistingSession(mode, chapterId, testNumber, writerId);
    if (existing) {
      const ok = confirm(`Test #${testNumber} already exists for this selection (${existing.score}/${existing.total}).\n\nClick OK to overwrite Test #${testNumber}, or Cancel to choose a new Test Number.`);
      if (!ok) return;
    }

    state.activePractice = {
      mode,
      mountId,
      chapterId: chapterId ? Number(chapterId) : null,
      writerId,
      writerName,
      testNumber: Number(testNumber) || 1,
      questions: pool,
      answers: {}, // questionId -> chosenKey
      sessionId: existing ? existing.id : CivilDB.generateId('sess'),
      savedAt: null
    };

    renderPracticeRunner();
    const mountEl = $(mountId);
    if (mountEl) mountEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderPracticeRunner() {
    const p = state.activePractice;
    if (!p) return;
    const mount = $(p.mountId);
    if (!mount) return;

    const total = p.questions.length;
    const answeredKeys = Object.keys(p.answers);
    const answeredCount = answeredKeys.length;
    const correctCount = p.questions.filter((q) => p.answers[q.id] === q.correctAnswer).length;
    const wrongCount = answeredCount - correctCount;
    const pct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

    const title = p.mode === 'retry'
      ? `Retry Wrong Questions (${total})`
      : `Ch ${p.chapterId}: ${getChapterById(p.chapterId).name} · Test #${p.testNumber}${p.mode === 'writer' ? ` · ${p.writerName}` : ''}`;

    const barHtml = `
      <div class="runner-bar">
        <div class="runner-meta">
          <span>${escapeHtml(title)}</span>
          <span class="tag tag-green">✓ ${correctCount}</span>
          <span class="tag tag-red">✕ ${wrongCount}</span>
          <span class="tag tag-slate">${answeredCount}/${total}</span>
        </div>
        <div class="action-row">
          <button type="button" class="btn btn-secondary btn-sm" id="finishPracticeBtn">Save &amp; Finish</button>
          <button type="button" class="btn btn-ghost btn-sm" id="closePracticeBtn">Close</button>
        </div>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    `;

    const cardsHtml = p.questions.map((q, idx) => {
      const chosen = p.answers[q.id] || null;
      const locked = chosen !== null;

      const optionsHtml = ['A', 'B', 'C', 'D'].map((key) => {
        let cls = 'option-btn';
        if (locked) {
          if (key === q.correctAnswer) cls += ' correct';
          else if (key === chosen) cls += ' wrong';
        }
        return `
          <button type="button" class="${cls}" data-pq-id="${escapeHtml(q.id)}" data-pq-opt="${key}" ${locked ? 'disabled' : ''}>
            <span class="option-key">${key}</span>
            <span>${escapeHtml(q.options[key])}</span>
          </button>
        `;
      }).join('');

      const expHtml = locked && q.explanation
        ? `<div class="explanation-box"><strong>Explanation:</strong> ${escapeHtml(q.explanation)}</div>`
        : '';

      return `
        <article class="question-card">
          <div class="question-header">
            <span class="q-num-badge">Q${idx + 1}</span>
            <div class="q-meta-tags">
              <span class="tag tag-slate">Ch ${q.chapterId}</span>
              <span class="tag tag-teal">${escapeHtml(q.writerName || 'Unknown')}</span>
            </div>
          </div>
          <p class="q-text">${escapeHtml(q.text)}</p>
          <div class="options-grid">${optionsHtml}</div>
          ${expHtml}
        </article>
      `;
    }).join('');

    const summaryBanner = answeredCount === total && total > 0
      ? `<div class="status-msg success"><strong>All questions answered!</strong> Score: ${correctCount}/${total} (${Math.round((correctCount / total) * 100)}%). Wrong answers are logged in your Wrong Bank.</div>`
      : '';

    mount.innerHTML = `<div class="mt-md">${barHtml}${summaryBanner}${cardsHtml}</div>`;

    // Bind option clicks
    mount.querySelectorAll('[data-pq-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const qId = btn.dataset.pqId;
        const opt = btn.dataset.pqOpt;
        if (state.activePractice.answers[qId]) return;

        state.activePractice.answers[qId] = opt;
        const q = state.activePractice.questions.find((x) => x.id === qId);

        if (q && opt !== q.correctAnswer) {
          await CivilDB.addWrongLogEntry({
            questionId: q.id,
            chapterId: Number(q.chapterId),
            writerId: q.writerId,
            writerName: q.writerName || 'Unknown',
            mode: state.activePractice.mode,
            testNumber: state.activePractice.testNumber,
            selectedOption: opt,
            correctOption: q.correctAnswer,
            questionText: q.text,
            options: q.options,
            explanation: q.explanation || '',
            timestamp: new Date().toISOString()
          });
        }

        // Persist session progress automatically
        if (state.activePractice.mode !== 'retry') {
          await persistActivePracticeSession();
        }

        renderPracticeRunner();
      });
    });

    $('finishPracticeBtn').addEventListener('click', async () => {
      if (state.activePractice.mode !== 'retry') {
        await persistActivePracticeSession();
      }
      await reloadAllData();
      const score = p.questions.filter((q) => p.answers[q.id] === q.correctAnswer).length;
      showToast(`Saved! Score: ${score}/${total}`);
    });

    $('closePracticeBtn').addEventListener('click', async () => {
      mount.innerHTML = '';
      state.activePractice = null;
      await reloadAllData();
    });
  }

  async function persistActivePracticeSession() {
    const p = state.activePractice;
    if (!p || p.mode === 'retry') return;
    const total = p.questions.length;
    const score = p.questions.filter((q) => p.answers[q.id] === q.correctAnswer).length;
    const ch = getChapterById(p.chapterId);
    const session = {
      id: p.sessionId,
      mode: p.mode,
      chapterId: p.chapterId,
      chapterName: ch.name,
      writerId: p.mode === 'writer' ? p.writerId : null,
      writerName: p.mode === 'writer' ? p.writerName : 'All Writers',
      testNumber: p.testNumber,
      questionIds: p.questions.map((q) => q.id),
      answers: { ...p.answers },
      score,
      total,
      percentage: total > 0 ? Math.round((score / total) * 100) : 0,
      timestamp: new Date().toISOString()
    };
    await CivilDB.saveTestSession(session);
  }

  // =========================================================================
  // 10. Mock Test Mode (50 Marks, 40 Minutes, Proportional Sampling)
  // =========================================================================
  function computeMockPlan() {
    const paper = state.mockPaper;
    const byChapter = new Map();
    for (const ch of SYLLABUS) byChapter.set(ch.id, []);
    for (const q of state.questions) {
      const chId = Number(q.chapterId);
      if (byChapter.has(chId)) byChapter.get(chId).push(q);
    }

    const deficits = [];
    let directAvailable = 0;
    let totalDeficit = 0;

    if (paper === 'general') {
      const gaTopics = GENERAL_SYLLABUS.filter((c) => c.section === 'ga');
      const gaPool = gaTopics.flatMap((c) => byChapter.get(c.id) || []);
      const gaTake = Math.min(GA_COMBINED_WEIGHT, gaPool.length);
      directAvailable += gaTake;
      if (gaPool.length < GA_COMBINED_WEIGHT) {
        const missing = GA_COMBINED_WEIGHT - gaPool.length;
        totalDeficit += missing;
        deficits.push({
          code: '1',
          chapterId: 101,
          name: 'General Awareness & Contemporary Issues (1.1–1.16 combined)',
          required: GA_COMBINED_WEIGHT,
          available: gaPool.length,
          missing
        });
      }

      const reasoningTopics = GENERAL_SYLLABUS.filter((c) => c.section === 'reasoning');
      for (const ch of reasoningTopics) {
        const pool = byChapter.get(ch.id) || [];
        directAvailable += Math.min(ch.weight, pool.length);
        const missing = Math.max(0, ch.weight - pool.length);
        if (missing > 0) {
          totalDeficit += missing;
          deficits.push({ code: ch.code, chapterId: ch.id, name: ch.name, required: ch.weight, available: pool.length, missing });
        }
      }

      const paperBank = state.questions.filter((q) => Number(q.chapterId) >= 100);
      return { paper, byChapter, gaPool, deficits, directAvailable, totalDeficit, totalBank: paperBank.length, paperBank };
    }

    for (const ch of CIVIL_SYLLABUS) {
      const pool = byChapter.get(ch.id) || [];
      const take = Math.min(ch.weight, pool.length);
      directAvailable += take;
      const missing = Math.max(0, ch.weight - pool.length);
      if (missing > 0) {
        totalDeficit += missing;
        deficits.push({ code: ch.code, chapterId: ch.id, name: ch.name, required: ch.weight, available: pool.length, missing });
      }
    }

    const paperBank = state.questions.filter((q) => Number(q.chapterId) >= 1 && Number(q.chapterId) <= 10);
    return { paper, byChapter, deficits, directAvailable, totalDeficit, totalBank: paperBank.length, paperBank };
  }

  function renderMockReadiness() {
    const plan = computeMockPlan();
    const descEl = $('mockPaperDesc');
    if (descEl) {
      descEl.textContent = plan.paper === 'general'
        ? 'General Awareness & General Ability Test (50 Marks · 40:00): samples 25 from 1.1–1.16 (General Awareness) + 9 Logical + 8 Numerical + 8 Spatial Reasoning. Auto-submits at 00:00.'
        : 'Every run generates a fresh, newly shuffled 50-question exam sampled strictly by exact Civil Engineering weights (5, 7, 6, 5, 6, 6, 5, 4, 3, 3). Auto-submits at 00:00.';
    }

    const summaryEl = $('mockReadinessSummary');
    summaryEl.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">${plan.paper === 'general' ? 'GK/IQ Bank' : 'Civil Bank'}</div>
        <div class="kpi-value">${plan.totalBank}</div>
        <div class="kpi-sub">${plan.paper === 'general' ? '1.1–1.16 + 2.1–2.3' : 'across 10 chapters'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Direct Weight Match</div>
        <div class="kpi-value">${plan.directAvailable} / ${TOTAL_MOCK_MARKS}</div>
        <div class="kpi-sub">by exact syllabus weight</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Section Deficit</div>
        <div class="kpi-value" style="color:${plan.totalDeficit === 0 ? 'var(--success)' : 'var(--warning)'};">${plan.totalDeficit}</div>
        <div class="kpi-sub">${plan.deficits.length} section(s) short</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Timer</div>
        <div class="kpi-value">40:00</div>
        <div class="kpi-sub">auto-submit at 00:00</div>
      </div>
    `;

    const warnEl = $('mockShortfallWarning');
    const choiceRow = $('mockShortfallChoiceRow');
    if (plan.totalBank === 0) {
      warnEl.classList.remove('hidden');
      warnEl.innerHTML = `<strong>No ${plan.paper === 'general' ? 'General Awareness / Reasoning' : 'Civil Engineering'} questions uploaded yet.</strong> Please upload MCQs in the <em>Upload/Bank</em> tab first.`;
      choiceRow.classList.add('hidden');
      $('startMockTestBtn').disabled = true;
    } else if (plan.totalDeficit > 0) {
      warnEl.classList.remove('hidden');
      choiceRow.classList.remove('hidden');
      const items = plan.deficits.map((d) => `<li>${escapeHtml(d.code)} (${escapeHtml(d.name)}): have <strong>${d.available}</strong> / need <strong>${d.required}</strong> (shortfall: <strong>${d.missing}</strong>)</li>`).join('');
      warnEl.innerHTML = `<strong>Proportional Shortfall Warning (${plan.totalDeficit} question deficit):</strong><ul style="margin:0.3rem 0 0;padding-left:1.2rem;">${items}</ul>`;
      $('startMockTestBtn').disabled = false;
    } else {
      warnEl.classList.add('hidden');
      choiceRow.classList.add('hidden');
      $('startMockTestBtn').disabled = false;
    }
  }

  function startNewMockTest() {
    const plan = computeMockPlan();
    if (plan.totalBank === 0) {
      showToast('Upload questions for this paper before starting a mock test.');
      return;
    }

    const modeRadio = document.querySelector('input[name="mockShortfallMode"]:checked');
    const shortfallMode = modeRadio ? modeRadio.value : 'backfill';

    const selected = [];
    const selectedIds = new Set();

    if (plan.paper === 'general') {
      // 1. Sample 25 from General Awareness (1.1–1.16)
      const gaShuffled = shuffleArray(plan.gaPool || []);
      for (const q of gaShuffled.slice(0, GA_COMBINED_WEIGHT)) {
        selected.push(q);
        selectedIds.add(q.id);
      }
      // 2. Sample 9 Logical, 8 Numerical, 8 Spatial
      for (const ch of GENERAL_SYLLABUS.filter((c) => c.section === 'reasoning')) {
        const shuffledPool = shuffleArray(plan.byChapter.get(ch.id) || []);
        for (const q of shuffledPool.slice(0, ch.weight)) {
          selected.push(q);
          selectedIds.add(q.id);
        }
      }
    } else {
      // Sample proportionally from Civil Engineering chapters (5,7,6,5,6,6,5,4,3,3)
      for (const ch of CIVIL_SYLLABUS) {
        const shuffledPool = shuffleArray(plan.byChapter.get(ch.id) || []);
        for (const q of shuffledPool.slice(0, ch.weight)) {
          selected.push(q);
          selectedIds.add(q.id);
        }
      }
    }

    // Backfill from remaining questions within the same paper if requested
    if (shortfallMode === 'backfill' && selected.length < TOTAL_MOCK_MARKS) {
      const leftovers = shuffleArray(plan.paperBank.filter((q) => !selectedIds.has(q.id)));
      const need = TOTAL_MOCK_MARKS - selected.length;
      for (const q of leftovers.slice(0, need)) {
        selected.push(q);
        selectedIds.add(q.id);
      }
    }

    const finalQuestions = shuffleArray(selected);
    clearMockTimer();

    state.activeMock = {
      paper: plan.paper,
      questions: finalQuestions,
      answers: {},
      startedAt: Date.now(),
      remainingSeconds: MOCK_DURATION_SECONDS,
      submitted: false,
      timerId: null
    };

    $('mockSetupCard').classList.add('hidden');
    renderActiveMock();

    state.activeMock.timerId = setInterval(() => {
      if (!state.activeMock || state.activeMock.submitted) return;
      state.activeMock.remainingSeconds -= 1;
      const badge = $('mockTimerBadge');
      if (badge) {
        badge.textContent = formatMMSS(state.activeMock.remainingSeconds);
        badge.classList.toggle('urgent', state.activeMock.remainingSeconds <= 300);
      }
      if (state.activeMock.remainingSeconds <= 0) {
        clearMockTimer();
        showToast('Time is up (00:00)! Auto-submitting your mock test...');
        submitMockTest(true);
      }
    }, 1000);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function clearMockTimer() {
    if (state.activeMock && state.activeMock.timerId) {
      clearInterval(state.activeMock.timerId);
      state.activeMock.timerId = null;
    }
  }

  function renderActiveMock() {
    const m = state.activeMock;
    if (!m) return;
    const mount = $('mockRunnerMount');
    const total = m.questions.length;
    const answeredCount = Object.keys(m.answers).length;
    const pct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

    const paletteHtml = m.questions.map((q, idx) => {
      const cls = m.answers[q.id] ? 'palette-btn answered' : 'palette-btn';
      return `<button type="button" class="${cls}" data-jump-q="${idx + 1}">${idx + 1}</button>`;
    }).join('');

    const cardsHtml = m.questions.map((q, idx) => {
      const chosen = m.answers[q.id] || null;
      const optionsHtml = ['A', 'B', 'C', 'D'].map((key) => {
        const cls = chosen === key ? 'option-btn selected' : 'option-btn';
        return `
          <button type="button" class="${cls}" data-mq-id="${escapeHtml(q.id)}" data-mq-opt="${key}">
            <span class="option-key">${key}</span>
            <span>${escapeHtml(q.options[key])}</span>
          </button>
        `;
      }).join('');

      return `
        <article class="question-card" id="mock-q-${idx + 1}">
          <div class="question-header">
            <span class="q-num-badge">Q${idx + 1} / ${total}</span>
            <div class="q-meta-tags">
              <span class="tag tag-slate">Ch ${q.chapterId}</span>
              <span class="tag tag-teal">${escapeHtml(q.writerName || 'Unknown')}</span>
            </div>
          </div>
          <p class="q-text">${escapeHtml(q.text)}</p>
          <div class="options-grid">${optionsHtml}</div>
        </article>
      `;
    }).join('');

    mount.innerHTML = `
      <div class="runner-bar">
        <div class="runner-meta">
          <span class="timer-badge ${m.remainingSeconds <= 300 ? 'urgent' : ''}" id="mockTimerBadge">${formatMMSS(m.remainingSeconds)}</span>
          <span id="mockAnsweredLabel">${answeredCount} / ${total} Answered</span>
        </div>
        <div class="action-row">
          <button type="button" class="btn btn-primary btn-sm" id="submitMockBtn">Submit Mock Test</button>
          <button type="button" class="btn btn-ghost btn-sm" id="abortMockBtn">Exit</button>
        </div>
      </div>
      <div class="progress-track"><div class="progress-fill" id="mockProgressFill" style="width:${pct}%"></div></div>
      <article class="card" style="margin-bottom:0.9rem;">
        <h3>Quick Jump Palette</h3>
        <div class="palette-grid">${paletteHtml}</div>
      </article>
      ${cardsHtml}
    `;

    mount.querySelectorAll('[data-jump-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = $(`mock-q-${btn.dataset.jumpQ}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    mount.querySelectorAll('[data-mq-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.mqId;
        const opt = btn.dataset.mqOpt;
        m.answers[qId] = opt;

        // Update just this card's button state + top counters cleanly without losing scroll position
        const card = btn.closest('.question-card');
        card.querySelectorAll('.option-btn').forEach((ob) => {
          ob.classList.toggle('selected', ob.dataset.mqOpt === opt);
        });
        const newAnswered = Object.keys(m.answers).length;
        $('mockAnsweredLabel').textContent = `${newAnswered} / ${total} Answered`;
        $('mockProgressFill').style.width = `${Math.round((newAnswered / total) * 100)}%`;

        const qIndex = m.questions.findIndex((x) => x.id === qId);
        const palBtn = mount.querySelector(`[data-jump-q="${qIndex + 1}"]`);
        if (palBtn) palBtn.classList.add('answered');
      });
    });

    $('submitMockBtn').addEventListener('click', () => submitMockTest(false));
    $('abortMockBtn').addEventListener('click', () => {
      if (!confirm('Exit this mock test without saving?')) return;
      clearMockTimer();
      state.activeMock = null;
      mount.innerHTML = '';
      $('mockSetupCard').classList.remove('hidden');
    });
  }

  async function submitMockTest(isAutoSubmit) {
    const m = state.activeMock;
    if (!m || m.submitted) return;

    const total = m.questions.length;
    const unanswered = total - Object.keys(m.answers).length;

    if (!isAutoSubmit && unanswered > 0) {
      const ok = confirm(`You still have ${unanswered} unanswered question(s).\n\nAre you sure you want to submit now?`);
      if (!ok) return;
    }

    m.submitted = true;
    clearMockTimer();

    const timeTakenSeconds = Math.min(MOCK_DURATION_SECONDS, Math.max(1, Math.round((Date.now() - m.startedAt) / 1000)));
    let correct = 0;
    let wrong = 0;

    const chapterMap = new Map();
    const isGeneralMock = m.paper === 'general';
    if (isGeneralMock) {
      chapterMap.set('ga', {
        chapterId: '1',
        name: 'General Awareness & Contemporary Issues (1.1–1.16)',
        targetWeight: GA_COMBINED_WEIGHT,
        total: 0, attempted: 0, correct: 0, wrong: 0, unanswered: 0
      });
      for (const ch of GENERAL_SYLLABUS.filter((c) => c.section === 'reasoning')) {
        chapterMap.set(ch.id, {
          chapterId: ch.code,
          name: ch.name,
          targetWeight: ch.weight,
          total: 0, attempted: 0, correct: 0, wrong: 0, unanswered: 0
        });
      }
    } else {
      for (const ch of CIVIL_SYLLABUS) {
        chapterMap.set(ch.id, {
          chapterId: ch.code,
          name: ch.name,
          targetWeight: ch.weight,
          total: 0, attempted: 0, correct: 0, wrong: 0, unanswered: 0
        });
      }
    }

    const writerMap = new Map();
    const items = [];

    for (const q of m.questions) {
      const selected = m.answers[q.id] || null;
      const isCorrect = selected === q.correctAnswer;
      const isWrong = selected !== null && !isCorrect;
      if (isCorrect) correct++;
      if (isWrong) wrong++;

      const mapKey = isGeneralMock && Number(q.chapterId) >= 101 && Number(q.chapterId) <= 116
        ? 'ga'
        : Number(q.chapterId);
      const chStat = chapterMap.get(mapKey);
      if (chStat) {
        chStat.total++;
        if (selected !== null) chStat.attempted++;
        if (isCorrect) chStat.correct++;
        else if (isWrong) chStat.wrong++;
        else chStat.unanswered++;
      }

      const wName = q.writerName || 'Unknown';
      const wStat = writerMap.get(wName) || { writerName: wName, total: 0, correct: 0, wrong: 0 };
      wStat.total++;
      if (isCorrect) wStat.correct++;
      if (isWrong) wStat.wrong++;
      writerMap.set(wName, wStat);

      items.push({
        questionId: q.id,
        chapterId: Number(q.chapterId),
        writerId: q.writerId,
        writerName: wName,
        text: q.text,
        options: q.options,
        correctAnswer: q.correctAnswer,
        selectedOption: selected,
        explanation: q.explanation || '',
        status: selected === null ? 'unanswered' : (isCorrect ? 'correct' : 'wrong')
      });
    }

    const attempted = correct + wrong;
    const report = {
      id: CivilDB.generateId('mock'),
      timestamp: new Date().toISOString(),
      autoSubmitted: isAutoSubmit,
      durationSeconds: MOCK_DURATION_SECONDS,
      timeTakenSeconds,
      totalQuestions: total,
      attempted,
      correct,
      wrong,
      unanswered: total - attempted,
      score: correct,
      percentage: total > 0 ? Math.round((correct / total) * 100) : 0,
      accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
      chapterBreakdown: Array.from(chapterMap.values()),
      writerBreakdown: Array.from(writerMap.values()),
      items
    };

    await CivilDB.saveMockHistory(report);
    state.activeMock = null;
    state.lastMockReport = report;
    state.reportFilter = 'all';

    await reloadAllData();
    renderMockReport(report);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderMockReport(report) {
    $('mockSetupCard').classList.add('hidden');
    const mount = $('mockRunnerMount');
    const filter = state.reportFilter || 'all';

    const chapterRows = report.chapterBreakdown.map((c) => `
      <tr>
        <td>${c.chapterId}. ${escapeHtml(c.name)}</td>
        <td class="num">${c.attempted}</td>
        <td class="num" style="color:var(--success);font-weight:700;">${c.correct}</td>
        <td class="num" style="color:var(--danger);font-weight:700;">${c.wrong}</td>
        <td class="num">${c.unanswered}</td>
        <td class="num"><strong>${c.correct}</strong> / ${c.targetWeight}</td>
      </tr>
    `).join('');

    const writerRows = report.writerBreakdown.map((w) => `
      <span class="writer-chip">
        <span>${escapeHtml(w.writerName)}:</span>
        <span class="chip-count">${w.correct}/${w.total} correct</span>
      </span>
    `).join('');

    const filteredItems = report.items.filter((it) => filter === 'all' || it.status === filter);
    const reviewHtml = filteredItems.map((it, idx) => {
      const badge = it.status === 'correct'
        ? '<span class="tag tag-green">Correct</span>'
        : it.status === 'wrong'
          ? '<span class="tag tag-red">Wrong</span>'
          : '<span class="tag tag-amber">Unanswered</span>';

      const opts = ['A', 'B', 'C', 'D'].map((k) => {
        let cls = 'option-btn';
        if (k === it.correctAnswer) cls += ' correct';
        else if (k === it.selectedOption) cls += ' wrong';
        return `<div class="${cls}" style="cursor:default;"><span class="option-key">${k}</span><span>${escapeHtml(it.options[k])}</span></div>`;
      }).join('');

      return `
        <article class="question-card">
          <div class="question-header">
            <span class="q-num-badge">Q${report.items.indexOf(it) + 1}</span>
            <div class="q-meta-tags">
              <span class="tag tag-slate">Ch ${it.chapterId}</span>
              <span class="tag tag-teal">${escapeHtml(it.writerName)}</span>
              ${badge}
            </div>
          </div>
          <p class="q-text">${escapeHtml(it.text)}</p>
          <div class="options-grid">${opts}</div>
          ${it.explanation ? `<div class="explanation-box"><strong>Explanation:</strong> ${escapeHtml(it.explanation)}</div>` : ''}
        </article>
      `;
    }).join('');

    mount.innerHTML = `
      <article class="card">
        <div class="card-header">
          <div>
            <h2>Mock Test Report ${report.autoSubmitted ? '(Auto-Submitted)' : ''}</h2>
            <p class="muted-text">${escapeHtml(formatDateTime(report.timestamp))}</p>
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-primary btn-sm" id="backToMockSetupBtn">New Mock Test</button>
          </div>
        </div>

        <div class="mock-readiness-summary">
          <div class="kpi-card">
            <div class="kpi-label">Total Score</div>
            <div class="kpi-value">${report.score} / ${report.totalQuestions}</div>
            <div class="kpi-sub">${report.percentage}% overall</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Accuracy</div>
            <div class="kpi-value">${report.accuracy}%</div>
            <div class="kpi-sub">${report.attempted} attempted</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Time Taken</div>
            <div class="kpi-value">${formatMMSS(report.timeTakenSeconds)}</div>
            <div class="kpi-sub">of 40:00 limit</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Breakdown</div>
            <div class="kpi-value" style="font-size:1.15rem;">
              <span style="color:var(--success)">${report.correct}✓</span> ·
              <span style="color:var(--danger)">${report.wrong}✕</span> ·
              <span style="color:var(--warning)">${report.unanswered}–</span>
            </div>
            <div class="kpi-sub">Correct · Wrong · Skipped</div>
          </div>
        </div>

        <h3 class="mt-md">Chapter-Wise Breakdown</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Chapter</th>
                <th class="num">Attempted</th>
                <th class="num">Correct</th>
                <th class="num">Wrong</th>
                <th class="num">Unanswered</th>
                <th class="num">Marks / Weight</th>
              </tr>
            </thead>
            <tbody>${chapterRows}</tbody>
          </table>
        </div>

        <h3 class="mt-md">Writer Distribution Summary</h3>
        <div class="chip-list">${writerRows}</div>
      </article>

      <article class="card mt-md">
        <div class="card-header">
          <h2>Question-by-Question Review</h2>
        </div>
        <div class="filter-pills">
          <button type="button" class="filter-pill ${filter === 'all' ? 'active' : ''}" data-rfilter="all">All (${report.items.length})</button>
          <button type="button" class="filter-pill ${filter === 'wrong' ? 'active' : ''}" data-rfilter="wrong">Wrong (${report.wrong})</button>
          <button type="button" class="filter-pill ${filter === 'unanswered' ? 'active' : ''}" data-rfilter="unanswered">Unanswered (${report.unanswered})</button>
          <button type="button" class="filter-pill ${filter === 'correct' ? 'active' : ''}" data-rfilter="correct">Correct (${report.correct})</button>
        </div>
        ${reviewHtml || '<div class="empty-state">No questions match this filter.</div>'}
      </article>
    `;

    $('backToMockSetupBtn').addEventListener('click', () => {
      mount.innerHTML = '';
      state.lastMockReport = null;
      $('mockSetupCard').classList.remove('hidden');
      renderMockReadiness();
    });

    mount.querySelectorAll('[data-rfilter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reportFilter = btn.dataset.rfilter;
        renderMockReport(report);
      });
    });
  }

  // =========================================================================
  // 11. Wrong Question Bank & Retry Mode
  // =========================================================================
  function getFilteredWrongEntries() {
    const chVal = $('wrongFilterChapter').value;
    const wrVal = $('wrongFilterWriter').value;
    const testVal = $('wrongFilterTest').value.trim();

    return state.wrongLog.filter((item) => {
      if (chVal && chVal !== 'all' && Number(item.chapterId) !== Number(chVal)) return false;
      if (wrVal && wrVal !== 'all' && item.writerId !== wrVal) return false;
      if (testVal && Number(item.testNumber) !== Number(testVal)) return false;
      return true;
    });
  }

  function renderWrongBank() {
    const list = getFilteredWrongEntries();
    const container = $('wrongListContainer');

    if (list.length === 0) {
      container.innerHTML = '<div class="empty-state">No wrong questions logged for this filter. Great work!</div>';
      $('retryWrongBtn').disabled = true;
      $('clearFilteredWrongBtn').disabled = true;
      return;
    }

    $('retryWrongBtn').disabled = false;
    $('clearFilteredWrongBtn').disabled = false;

    container.innerHTML = list.map((w) => `
      <div class="wrong-item">
        <div class="wrong-item-header">
          <div class="q-meta-tags">
            <span class="tag tag-slate">Ch ${w.chapterId}</span>
            <span class="tag tag-teal">${escapeHtml(w.writerName || 'Unknown')}</span>
            <span class="tag tag-amber">Test #${w.testNumber} (${escapeHtml(w.mode || 'chapter')})</span>
          </div>
          <div class="action-row">
            <span class="muted-text">${escapeHtml(formatDateTime(w.timestamp))}</span>
            <button type="button" class="btn btn-ghost btn-xs" data-del-wrong="${escapeHtml(w.id)}">Remove</button>
          </div>
        </div>
        <p style="margin-bottom:0.25rem;font-weight:600;">${escapeHtml(w.questionText)}</p>
        <div class="wrong-answers-row">
          <span style="color:var(--danger);font-weight:700;">Your answer: ${escapeHtml(w.selectedOption)} (${escapeHtml(w.options?.[w.selectedOption] || '')})</span>
          <span style="color:var(--success);font-weight:700;">Correct: ${escapeHtml(w.correctOption)} (${escapeHtml(w.options?.[w.correctOption] || '')})</span>
        </div>
        ${w.explanation ? `<p class="muted-text" style="margin-top:0.35rem;"><em>Explanation: ${escapeHtml(w.explanation)}</em></p>` : ''}
      </div>
    `).join('');

    container.querySelectorAll('[data-del-wrong]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await CivilDB.deleteWrongLogEntry(btn.dataset.delWrong);
        showToast('Removed from Wrong Bank.');
        await reloadAllData();
      });
    });
  }

  function startRetryWrongQuestions() {
    const entries = getFilteredWrongEntries();
    if (entries.length === 0) return;

    // Deduplicate by questionId so retrying doesn't repeat the exact same item twice
    const uniqueMap = new Map();
    for (const e of entries) {
      if (!uniqueMap.has(e.questionId)) {
        uniqueMap.set(e.questionId, {
          id: e.questionId,
          chapterId: e.chapterId,
          writerId: e.writerId,
          writerName: e.writerName,
          text: e.questionText,
          options: e.options,
          correctAnswer: e.correctOption,
          explanation: e.explanation || ''
        });
      }
    }

    startPracticeSession({
      mode: 'retry',
      chapterId: null,
      testNumber: 1,
      shuffle: true,
      customQuestions: Array.from(uniqueMap.values()),
      mountId: 'wrongRetryMount'
    });
  }

  // =========================================================================
  // 12. History (Mock Attempts & Practice Sessions)
  // =========================================================================
  function renderHistory() {
    $('mockHistoryCount').textContent = `${state.mockHistory.length} attempt(s)`;
    const mockListEl = $('mockHistoryList');

    if (state.mockHistory.length === 0) {
      mockListEl.innerHTML = '<div class="empty-state">No completed mock tests yet. Take a 40-minute mock test to see detailed reports here!</div>';
    } else {
      mockListEl.innerHTML = state.mockHistory.map((h) => `
        <div class="history-item">
          <div class="history-item-header">
            <div>
              <strong>${h.score} / ${h.totalQuestions} (${h.percentage}%)</strong>
              <span class="muted-text"> · Accuracy: ${h.accuracy}% · Time: ${formatMMSS(h.timeTakenSeconds)}</span>
            </div>
            <div class="action-row">
              <button type="button" class="btn btn-secondary btn-xs" data-view-mock="${escapeHtml(h.id)}">View Report</button>
              <button type="button" class="btn btn-ghost btn-xs" data-del-mock="${escapeHtml(h.id)}">Delete</button>
            </div>
          </div>
          <div class="muted-text">${escapeHtml(formatDateTime(h.timestamp))} · Correct: ${h.correct} · Wrong: ${h.wrong} · Unanswered: ${h.unanswered}</div>
        </div>
      `).join('');

      mockListEl.querySelectorAll('[data-view-mock]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rec = state.mockHistory.find((x) => x.id === btn.dataset.viewMock);
          if (!rec) return;
          state.lastMockReport = rec;
          state.reportFilter = 'all';
          switchTab('mock');
          renderMockReport(rec);
        });
      });

      mockListEl.querySelectorAll('[data-del-mock]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Delete this mock test record?')) return;
          await CivilDB.deleteMockHistory(btn.dataset.delMock);
          showToast('Mock attempt deleted.');
          await reloadAllData();
        });
      });
    }

    $('sessionHistoryCount').textContent = `${state.testSessions.length} session(s)`;
    const tbody = $('sessionHistoryTbody');
    if (state.testSessions.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No Chapter-Wise or By-Writer test sessions saved yet.</td></tr>';
    } else {
      tbody.innerHTML = state.testSessions.map((s) => `
        <tr>
          <td>${escapeHtml(formatDateTime(s.timestamp))}</td>
          <td><span class="tag ${s.mode === 'writer' ? 'tag-teal' : 'tag-slate'}">${s.mode === 'writer' ? 'By Writer' : 'Chapter'}</span></td>
          <td>Ch ${s.chapterId}: ${escapeHtml(s.chapterName || getChapterById(s.chapterId).name)}</td>
          <td>${escapeHtml(s.writerName || 'All Writers')}</td>
          <td class="num"><strong>#${s.testNumber}</strong></td>
          <td class="num"><strong>${s.score}/${s.total}</strong> (${s.percentage}%)</td>
          <td class="num"><button type="button" class="btn btn-ghost btn-xs" data-del-session="${escapeHtml(s.id)}">Delete</button></td>
        </tr>
      `).join('');

      tbody.querySelectorAll('[data-del-session]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await CivilDB.remove('testSessions', btn.dataset.delSession);
          showToast('Session removed.');
          await reloadAllData();
        });
      });
    }
  }

  // =========================================================================
  // 13. Event Binding & Initialization
  // =========================================================================
  function bindEvents() {
    $('themeToggleBtn').addEventListener('click', toggleTheme);

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Paper switchers (Civil Engineering vs General Awareness & Ability Test)
    document.querySelectorAll('[data-overview-paper]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.overviewPaper = btn.dataset.overviewPaper;
        document.querySelectorAll('[data-overview-paper]').forEach((b) => b.classList.toggle('active', b === btn));
        renderBankOverview();
      });
    });

    document.querySelectorAll('[data-matrix-paper]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.matrixPaper = btn.dataset.matrixPaper;
        document.querySelectorAll('[data-matrix-paper]').forEach((b) => b.classList.toggle('active', b === btn));
        renderWriterMatrix();
      });
    });

    document.querySelectorAll('[data-mock-paper]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mockPaper = btn.dataset.mockPaper;
        document.querySelectorAll('[data-mock-paper]').forEach((b) => b.classList.toggle('active', b === btn));
        renderMockReadiness();
      });
    });

    // Inline + Add New Writer
    $('uploadWriterSelect').addEventListener('change', (e) => {
      if (e.target.value === ADD_WRITER_SENTINEL) {
        openInlineAddWriterBox();
      } else {
        $('inlineAddWriterBox').classList.add('hidden');
      }
    });
    const manageAddBtn = $('manageWritersAddBtn');
    if (manageAddBtn) {
      manageAddBtn.addEventListener('click', () => {
        openInlineAddWriterBox({ scrollToBox: true });
      });
    }
    ['newWriterNameInput', 'newWriterBookInput'].forEach((id) => {
      const el = $(id);
      if (el) {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleSaveNewWriter();
          }
        });
      }
    });
    $('saveNewWriterBtn').addEventListener('click', handleSaveNewWriter);
    $('cancelNewWriterBtn').addEventListener('click', () => {
      $('inlineAddWriterBox').classList.add('hidden');
      if (state.writers.length > 0) $('uploadWriterSelect').value = state.writers[0].id;
    });

    // File input & drag-drop
    const fileInput = $('fileUploadInput');
    const dropzone = $('fileDropzone');
    fileInput.addEventListener('change', () => updateSelectedFilesUI(fileInput.files));
    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('dragover'); });
    });
    dropzone.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files) {
        fileInput.files = e.dataTransfer.files;
        updateSelectedFilesUI(e.dataTransfer.files);
      }
    });

    $('parseFilesBtn').addEventListener('click', parseSelectedFiles);
    $('parseRawTextBtn').addEventListener('click', parseRawTextFallback);
    $('loadSampleMcqsBtn').addEventListener('click', () => {
      $('rawTextInput').value = SAMPLE_MCQ_TEXT;
      showToast('Sample MCQs loaded into text box.');
    });

    // Staging modal
    $('closeStagingBtn').addEventListener('click', closeStagingModal);
    $('cancelStagingBtn').addEventListener('click', closeStagingModal);
    $('commitStagingBtn').addEventListener('click', commitStaging);
    document.querySelectorAll('.stage-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.staging.activeStageTab = btn.dataset.stage;
        renderStagingTab();
      });
    });
    document.querySelectorAll('[data-bulk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.bulk;
        state.staging.duplicates.forEach((d) => {
          if (act === 'update' && !d.existing?.id) return;
          d.action = act;
        });
        renderStagingTab();
      });
    });

    // Backup / Restore & Safe Clear
    $('exportJsonBtn').addEventListener('click', handleExportJson);
    $('importJsonInput').addEventListener('change', (e) => {
      handleImportJsonFile(e.target.files[0], 'merge');
      e.target.value = '';
    });
    $('restoreJsonInput').addEventListener('change', (e) => {
      handleImportJsonFile(e.target.files[0], 'replace');
      e.target.value = '';
    });

    $('clearChapterBtn').addEventListener('click', async () => {
      const chId = Number($('clearChapterSelect').value);
      const ch = getChapterById(chId);
      const cnt = state.questions.filter((q) => Number(q.chapterId) === chId).length;
      if (cnt === 0) return showToast(`No questions in Ch ${chId}.`);
      if (!confirm(`Delete all ${cnt} question(s) in Chapter ${chId} (${ch.name})? Other chapters, writers, and history will remain untouched.`)) return;
      const removed = await CivilDB.clearQuestionsByChapter(chId);
      showToast(`Cleared ${removed} question(s) from Ch ${chId}.`);
      await reloadAllData();
    });

    $('clearWriterBtn').addEventListener('click', async () => {
      const wrId = $('clearWriterSelect').value;
      const wr = state.writers.find((w) => w.id === wrId);
      if (!wr) return;
      const cnt = state.questions.filter((q) => q.writerId === wrId).length;
      if (cnt === 0) return showToast(`No questions for ${wr.name}.`);
      if (!confirm(`Delete all ${cnt} question(s) tagged with writer "${wr.name}"? Other writers and history remain untouched.`)) return;
      const removed = await CivilDB.clearQuestionsByWriter(wrId);
      showToast(`Cleared ${removed} question(s) for ${wr.name}.`);
      await reloadAllData();
    });

    // Chapter-Wise practice setup
    $('chPracticeSelect').addEventListener('change', updateChapterSetupHints);
    $('chTestNumberInput').addEventListener('input', updateChapterSetupHints);
    $('startChapterTestBtn').addEventListener('click', () => {
      startPracticeSession({
        mode: 'chapter',
        chapterId: Number($('chPracticeSelect').value),
        testNumber: Number($('chTestNumberInput').value) || 1,
        shuffle: $('chShuffleToggle').checked,
        maxCount: Number($('chQuestionCountInput').value) || 0,
        mountId: 'practiceRunnerMount'
      });
    });

    // By-Writer practice setup
    $('wrPracticeWriterSelect').addEventListener('change', updateWriterSetupHints);
    $('wrPracticeChapterSelect').addEventListener('change', updateWriterSetupHints);
    $('wrTestNumberInput').addEventListener('input', updateWriterSetupHints);
    $('startWriterTestBtn').addEventListener('click', () => {
      startPracticeSession({
        mode: 'writer',
        writerId: $('wrPracticeWriterSelect').value,
        chapterId: Number($('wrPracticeChapterSelect').value),
        testNumber: Number($('wrTestNumberInput').value) || 1,
        shuffle: $('wrShuffleToggle').checked,
        maxCount: Number($('wrQuestionCountInput').value) || 0,
        mountId: 'writerRunnerMount'
      });
    });

    // Mock Test
    $('startMockTestBtn').addEventListener('click', startNewMockTest);

    // Wrong Bank filters & retry
    $('wrongFilterChapter').addEventListener('change', renderWrongBank);
    $('wrongFilterWriter').addEventListener('change', renderWrongBank);
    $('wrongFilterTest').addEventListener('input', renderWrongBank);
    $('retryWrongBtn').addEventListener('click', startRetryWrongQuestions);
    $('clearFilteredWrongBtn').addEventListener('click', async () => {
      const chVal = $('wrongFilterChapter').value;
      const wrVal = $('wrongFilterWriter').value;
      const testVal = $('wrongFilterTest').value.trim();
      const targets = getFilteredWrongEntries();
      if (targets.length === 0) return;
      if (!confirm(`Clear ${targets.length} filtered wrong-question log entry(s)?`)) return;
      await CivilDB.clearWrongLogFiltered((item) => {
        if (chVal && chVal !== 'all' && Number(item.chapterId) !== Number(chVal)) return false;
        if (wrVal && wrVal !== 'all' && item.writerId !== wrVal) return false;
        if (testVal && Number(item.testNumber) !== Number(testVal)) return false;
        return true;
      });
      showToast(`Cleared ${targets.length} wrong log entries.`);
      await reloadAllData();
    });
  }

  function registerServiceWorkerSafe() {
    if (!('serviceWorker' in navigator)) return;
    // Service workers require secure context (HTTPS or localhost). Skip gracefully on plain LAN HTTP.
    const isSecure = window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!isSecure) return;
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore registration issues silently on restricted origins
    });
  }

  async function init() {
    bindEvents();
    await CivilDB.openDB();
    await initTheme();
    await reloadAllData();
    registerServiceWorkerSafe();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
