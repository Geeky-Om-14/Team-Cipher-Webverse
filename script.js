/* ==========================================================================
   [PROJECT NAME] — Vanilla JavaScript Interactivity & GSAP Animations
   Pure ES6+ Vanilla JS (no build step required, works offline via file://)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. ICON INITIALIZATION (Lucide CDN + Offline Inline SVG Fallback)
     ------------------------------------------------------------------------ */
  const FALLBACK_ICONS = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>',
    'arrow-right': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    'play-circle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    'trash-2': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>'
  };

  function hydrateIcons(root = document) {
    if (typeof window.lucide !== 'undefined' && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
      return;
    }
    root.querySelectorAll('[data-lucide]').forEach((el) => {
      const key = el.getAttribute('data-lucide');
      if (key && FALLBACK_ICONS[key]) {
        el.innerHTML = FALLBACK_ICONS[key];
      }
    });
  }

  hydrateIcons();

  /* Helper: Safe Clipboard Copy (works online & in restricted sandboxes) */
  function copyTextSafely(text, onSuccess) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(() => {
        legacyCopy(text);
        onSuccess();
      });
    } else {
      legacyCopy(text);
      onSuccess();
    }
  }

  function legacyCopy(text) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
    } catch (_) {
      /* Ignore copy failures in strict environments */
    }
    document.body.removeChild(temp);
  }

  /* ------------------------------------------------------------------------
     2. MOBILE MENU DRAWER
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
      mobileDrawer.hidden = isOpen;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. HERO BROWSER MOCKUP INTERACTIVITY
     ------------------------------------------------------------------------ */
  const heroViewTabs = document.querySelectorAll('[data-hero-view]');
  const heroViewBoard = document.getElementById('heroViewBoard');
  const heroViewMetrics = document.getElementById('heroViewMetrics');
  const heroQuickAddForm = document.getElementById('heroQuickAddForm');
  const heroQuickInput = document.getElementById('heroQuickInput');
  const heroTaskList = document.getElementById('heroTaskList');
  const heroTaskCount = document.getElementById('heroTaskCount');

  heroViewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-hero-view');
      heroViewTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      if (heroViewBoard && heroViewMetrics) {
        heroViewBoard.hidden = target !== 'board';
        heroViewMetrics.hidden = target !== 'metrics';
      }
    });
  });

  function updateHeroTaskCount() {
    if (!heroTaskList || !heroTaskCount) return;
    const total = heroTaskList.querySelectorAll('.hero-task-item').length;
    const remaining = heroTaskList.querySelectorAll('.hero-task-item:not(.is-done)').length;
    heroTaskCount.textContent = `${remaining} open of ${total} items`;
  }

  if (heroTaskList) {
    heroTaskList.addEventListener('click', (event) => {
      const btn = event.target.closest('.task-check');
      if (!btn) return;
      const item = btn.closest('.hero-task-item');
      if (!item) return;

      const willBeDone = !item.classList.contains('is-done');
      item.classList.toggle('is-done', willBeDone);
      btn.innerHTML = willBeDone ? '<i data-lucide="check" aria-hidden="true"></i>' : '';
      hydrateIcons(btn);
      updateHeroTaskCount();
    });
  }

  if (heroQuickAddForm && heroQuickInput && heroTaskList) {
    heroQuickAddForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = heroQuickInput.value.trim();
      if (!text) return;

      const li = document.createElement('li');
      li.className = 'hero-task-item';

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'task-check';
      checkBtn.setAttribute('aria-label', 'Toggle task completion');

      const labelSpan = document.createElement('span');
      labelSpan.className = 'task-label';
      labelSpan.textContent = text;

      const ownerSpan = document.createElement('span');
      ownerSpan.className = 'task-owner';
      ownerSpan.textContent = 'You · Just now';

      li.append(checkBtn, labelSpan, ownerSpan);
      heroTaskList.prepend(li);
      heroQuickInput.value = '';
      updateHeroTaskCount();
    });
  }

  updateHeroTaskCount();

  /* ------------------------------------------------------------------------
     4. FEATURE 1: LIVE SEARCH & CATEGORY FILTER DEMO
     ------------------------------------------------------------------------ */
  const SEARCH_ITEMS = [
    { title: 'Stripe billing webhook v2', category: 'engineering', owner: 'Sam · Updated 12m ago' },
    { title: 'Onboarding doodle illustrations', category: 'design', owner: 'Maya · Updated 1h ago' },
    { title: 'Public launch checklist & press kit', category: 'launch', owner: 'Aria · Updated 2h ago' },
    { title: 'REST API rate-limit documentation', category: 'engineering', owner: 'Leo · Updated 4h ago' },
    { title: 'Pricing table contrast audit', category: 'design', owner: 'Maya · Updated yesterday' }
  ];

  const searchInput = document.getElementById('featureSearchInput');
  const filterTabs = document.querySelectorAll('.filter-tab');
  const searchResultsList = document.getElementById('searchResultsList');
  const searchResultCount = document.getElementById('searchResultCount');
  let activeCategory = 'all';

  function renderSearchResults() {
    if (!searchResultsList || !searchResultCount) return;
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();

    const matches = SEARCH_ITEMS.filter((item) => {
      const catMatch = activeCategory === 'all' || item.category === activeCategory;
      const textMatch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.owner.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return catMatch && textMatch;
    });

    searchResultCount.textContent = `${matches.length} ${matches.length === 1 ? 'item' : 'items'}`;
    searchResultsList.innerHTML = '';

    if (matches.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'search-empty';
      emptyLi.textContent = 'No matching workspace items. Try clearing your filter.';
      searchResultsList.appendChild(emptyLi);
      return;
    }

    matches.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'search-result-item';

      const title = document.createElement('span');
      title.className = 'search-result-title';
      title.textContent = item.title;

      const meta = document.createElement('span');
      meta.className = 'search-result-meta';
      meta.textContent = item.owner;

      li.append(title, meta);
      searchResultsList.appendChild(li);
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', renderSearchResults);
  }

  filterTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-filter') || 'all';
      filterTabs.forEach((t) => t.classList.toggle('is-active', t === btn));
      renderSearchResults();
    });
  });

  renderSearchResults();

  /* ------------------------------------------------------------------------
     5. FEATURE 2: WORKFLOW STAGE & CHECKLIST PROGRESS
     ------------------------------------------------------------------------ */
  const stageSteps = document.querySelectorAll('.stage-step');
  const workflowStageLabel = document.getElementById('workflowStageLabel');
  const workflowChecklist = document.getElementById('workflowChecklist');
  const workflowProgressFill = document.getElementById('workflowProgressFill');
  const workflowPercent = document.getElementById('workflowPercent');

  stageSteps.forEach((step) => {
    step.addEventListener('click', () => {
      const stageName = step.getAttribute('data-stage') || 'In Review';
      stageSteps.forEach((s) => s.classList.toggle('is-active', s === step));
      if (workflowStageLabel) {
        workflowStageLabel.textContent = `Stage: ${stageName}`;
      }
    });
  });

  function updateWorkflowProgress() {
    if (!workflowChecklist || !workflowProgressFill || !workflowPercent) return;
    const boxes = workflowChecklist.querySelectorAll('input[type="checkbox"]');
    const checked = workflowChecklist.querySelectorAll('input[type="checkbox"]:checked').length;
    const pct = boxes.length ? Math.round((checked / boxes.length) * 100) : 0;
    workflowProgressFill.style.width = `${pct}%`;
    workflowPercent.textContent = `${pct}% ready`;
  }

  if (workflowChecklist) {
    workflowChecklist.addEventListener('change', updateWorkflowProgress);
  }

  /* ------------------------------------------------------------------------
     6. FEATURE 3: DELIVERY VELOCITY ANALYTICS CHART
     ------------------------------------------------------------------------ */
  const ANALYTICS_DATA = {
    '7d': {
      total: '42 tasks',
      cycle: '1.6 days',
      rate: '96%',
      bars: [
        { label: 'Mon', val: 6, h: 48 },
        { label: 'Tue', val: 9, h: 72 },
        { label: 'Wed', val: 7, h: 56 },
        { label: 'Thu', val: 11, h: 88 },
        { label: 'Fri', val: 9, h: 72 },
        { label: 'Sat', val: 4, h: 32 }
      ]
    },
    '30d': {
      total: '168 tasks',
      cycle: '1.9 days',
      rate: '93%',
      bars: [
        { label: 'W1', val: 34, h: 62 },
        { label: 'W2', val: 41, h: 74 },
        { label: 'W3', val: 38, h: 68 },
        { label: 'W4', val: 55, h: 94 },
        { label: 'W5', val: 44, h: 78 },
        { label: 'W6', val: 49, h: 86 }
      ]
    },
    '90d': {
      total: '512 tasks',
      cycle: '2.1 days',
      rate: '95%',
      bars: [
        { label: 'Jan', val: 142, h: 66 },
        { label: 'Feb', val: 168, h: 78 },
        { label: 'Mar', val: 202, h: 94 },
        { label: 'Apr', val: 184, h: 84 },
        { label: 'May', val: 195, h: 90 },
        { label: 'Jun', val: 214, h: 98 }
      ]
    }
  };

  const rangeBtns = document.querySelectorAll('[data-range]');
  const analyticsTotal = document.getElementById('analyticsTotal');
  const analyticsCycle = document.getElementById('analyticsCycle');
  const analyticsRate = document.getElementById('analyticsRate');
  const analyticsBars = document.getElementById('analyticsBars');

  function renderAnalytics(rangeKey) {
    const data = ANALYTICS_DATA[rangeKey] || ANALYTICS_DATA['7d'];
    if (analyticsTotal) analyticsTotal.textContent = data.total;
    if (analyticsCycle) analyticsCycle.textContent = data.cycle;
    if (analyticsRate) analyticsRate.textContent = data.rate;
    if (!analyticsBars) return;

    analyticsBars.innerHTML = '';
    data.bars.forEach((bar) => {
      const col = document.createElement('div');
      col.className = 'analytics-bar-col';

      const num = document.createElement('span');
      num.className = 'analytics-bar-num tabular-nums';
      num.textContent = String(bar.val);

      const rect = document.createElement('div');
      rect.className = 'analytics-bar-rect';
      rect.style.height = `${bar.h}%`;

      const label = document.createElement('span');
      label.className = 'analytics-bar-label';
      label.textContent = bar.label;

      col.append(num, rect, label);
      analyticsBars.appendChild(col);
    });
  }

  rangeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-range') || '7d';
      rangeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderAnalytics(key);
    });
  });

  renderAnalytics('7d');

  /* ------------------------------------------------------------------------
     7. BENTO GRID INTERACTIONS (Shortcuts, Share Switch, Copy Snippet)
     ------------------------------------------------------------------------ */
  const shortcutBtns = document.querySelectorAll('.keycap-btn');
  const shortcutOutput = document.getElementById('shortcutOutput');

  shortcutBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      shortcutBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (shortcutOutput) {
        shortcutOutput.textContent = btn.getAttribute('data-shortcut-msg') || '';
      }
    });
  });

  const shareAccessToggle = document.getElementById('shareAccessToggle');
  const shareAccessStatus = document.getElementById('shareAccessStatus');

  if (shareAccessToggle && shareAccessStatus) {
    shareAccessToggle.addEventListener('click', () => {
      const enabled = shareAccessToggle.getAttribute('aria-checked') === 'true';
      const next = !enabled;
      shareAccessToggle.setAttribute('aria-checked', String(next));
      shareAccessStatus.textContent = next
        ? 'View-only link active · Copy URL ready'
        : 'Private workspace · Invite members only';
    });
  }

  const bentoCopyBtn = document.getElementById('bentoCopyBtn');
  if (bentoCopyBtn) {
    bentoCopyBtn.addEventListener('click', () => {
      const snippet = '{ "workspace": "[PROJECT NAME]", "format": "markdown+json", "lockIn": false }';
      copyTextSafely(snippet, () => {
        const label = bentoCopyBtn.querySelector('span');
        if (label) {
          label.textContent = 'Copied!';
          setTimeout(() => {
            label.textContent = 'Copy';
          }, 1800);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. INTERACTIVE SANDBOX (Tabs, Task Builder, Live CSS Theme Studio, Export)
     ------------------------------------------------------------------------ */
  const sandboxTabs = document.querySelectorAll('[data-sandbox-tab]');
  const sandboxPanels = {
    builder: document.getElementById('sandboxPanelBuilder'),
    theme: document.getElementById('sandboxPanelTheme'),
    export: document.getElementById('sandboxPanelExport')
  };

  const DEFAULT_SANDBOX_TASKS = [
    { id: 1, title: 'Customize [PROJECT NAME] hero copy', priority: 'High', done: true },
    { id: 2, title: 'Adjust :root accent colors for brand match', priority: 'Medium', done: false },
    { id: 3, title: 'Push standalone files to GitHub Pages', priority: 'Medium', done: false }
  ];

  let sandboxTasks = DEFAULT_SANDBOX_TASKS.map((t) => ({ ...t }));
  let currentAccent = '#6AC192';

  const sandboxTaskForm = document.getElementById('sandboxTaskForm');
  const sandboxTaskTitle = document.getElementById('sandboxTaskTitle');
  const sandboxTaskPriority = document.getElementById('sandboxTaskPriority');
  const sandboxTaskList = document.getElementById('sandboxTaskList');
  const sandboxCountLabel = document.getElementById('sandboxCountLabel');
  const sandboxResetTasks = document.getElementById('sandboxResetTasks');
  const sandboxJsonOutput = document.getElementById('sandboxJsonOutput');
  const sandboxCopyJsonBtn = document.getElementById('sandboxCopyJsonBtn');

  function updateJsonPreview() {
    if (!sandboxJsonOutput) return;
    const payload = {
      project: '[PROJECT NAME]',
      builtBy: 'Team Cipher',
      theme: {
        accentPrimary: currentAccent,
        doodleYellow: '#FFD166',
        doodleCoral: '#FF6B6B',
        doodlePurple: '#9B5DE5',
        doodleBlue: '#4CC9F0',
        doodlePink: '#F15BB5'
      },
      workflowSteps: sandboxTasks
    };
    sandboxJsonOutput.textContent = JSON.stringify(payload, null, 2);
  }

  function renderSandboxTasks() {
    if (!sandboxTaskList || !sandboxCountLabel) return;
    sandboxTaskList.innerHTML = '';

    sandboxCountLabel.textContent = `${sandboxTasks.length} ${sandboxTasks.length === 1 ? 'step' : 'steps'} in queue`;

    sandboxTasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = `sandbox-task-row${task.done ? ' is-done' : ''}`;

      const left = document.createElement('div');
      left.className = 'sandbox-task-left';

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'task-check';
      checkBtn.setAttribute('aria-label', `Toggle ${task.title}`);
      if (task.done) {
        checkBtn.innerHTML = '<i data-lucide="check" aria-hidden="true"></i>';
      }
      checkBtn.addEventListener('click', () => {
        task.done = !task.done;
        renderSandboxTasks();
      });

      const textSpan = document.createElement('span');
      textSpan.className = 'sandbox-task-text';
      textSpan.textContent = task.title;

      left.append(checkBtn, textSpan);

      const right = document.createElement('div');
      right.className = 'sandbox-task-right';

      const prio = document.createElement('span');
      prio.className = 'sandbox-priority';
      prio.textContent = task.priority;

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-delete-btn';
      delBtn.setAttribute('aria-label', `Remove ${task.title}`);
      delBtn.innerHTML = '<i data-lucide="trash-2" aria-hidden="true"></i>';
      delBtn.addEventListener('click', () => {
        sandboxTasks = sandboxTasks.filter((item) => item.id !== task.id);
        renderSandboxTasks();
      });

      right.append(prio, delBtn);
      li.append(left, right);
      sandboxTaskList.appendChild(li);
    });

    hydrateIcons(sandboxTaskList);
    updateJsonPreview();
  }

  sandboxTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-sandbox-tab');
      sandboxTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      Object.entries(sandboxPanels).forEach(([panelKey, panelEl]) => {
        if (panelEl) panelEl.hidden = panelKey !== key;
      });
      if (key === 'export') updateJsonPreview();
    });
  });

  if (sandboxTaskForm && sandboxTaskTitle && sandboxTaskPriority) {
    sandboxTaskForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = sandboxTaskTitle.value.trim();
      if (!title) return;

      sandboxTasks.push({
        id: Date.now(),
        title,
        priority: sandboxTaskPriority.value,
        done: false
      });

      sandboxTaskTitle.value = '';
      renderSandboxTasks();
    });
  }

  if (sandboxResetTasks) {
    sandboxResetTasks.addEventListener('click', () => {
      sandboxTasks = DEFAULT_SANDBOX_TASKS.map((t) => ({ ...t }));
      renderSandboxTasks();
    });
  }

  // Live CSS Variable Theme Studio
  const swatchBtns = document.querySelectorAll('.swatch-btn');
  const themeResetBtn = document.getElementById('themeResetBtn');

  function applyAccentTheme(colorHex) {
    currentAccent = colorHex;
    document.documentElement.style.setProperty('--accent-primary', colorHex);
    swatchBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-accent') === colorHex);
    });
    updateJsonPreview();
  }

  swatchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const hex = btn.getAttribute('data-accent');
      if (hex) applyAccentTheme(hex);
    });
  });

  if (themeResetBtn) {
    themeResetBtn.addEventListener('click', () => applyAccentTheme('#6AC192'));
  }

  if (sandboxCopyJsonBtn && sandboxJsonOutput) {
    sandboxCopyJsonBtn.addEventListener('click', () => {
      copyTextSafely(sandboxJsonOutput.textContent || '', () => {
        const label = sandboxCopyJsonBtn.querySelector('span');
        if (label) {
          label.textContent = 'Copied!';
          setTimeout(() => {
            label.textContent = 'Copy JSON';
          }, 1800);
        }
      });
    });
  }

  renderSandboxTasks();

  /* ------------------------------------------------------------------------
     9. VALIDATED EARLY ACCESS FORM & FOOTER YEAR
     ------------------------------------------------------------------------ */
  const earlyAccessForm = document.getElementById('earlyAccessForm');
  const earlyAccessEmail = document.getElementById('earlyAccessEmail');
  const earlyAccessFeedback = document.getElementById('earlyAccessFeedback');

  if (earlyAccessForm && earlyAccessEmail && earlyAccessFeedback) {
    earlyAccessForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = earlyAccessEmail.value.trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      earlyAccessFeedback.classList.remove('is-error', 'is-success');

      if (!validEmail) {
        earlyAccessFeedback.classList.add('is-error');
        earlyAccessFeedback.textContent = 'Please enter a valid work email address.';
        earlyAccessEmail.focus();
        return;
      }

      earlyAccessFeedback.classList.add('is-success');
      earlyAccessFeedback.textContent = `Workspace invite reserved for ${email}. Check your inbox shortly!`;
      earlyAccessForm.reset();
    });
  }

  // Dynamic footer year
  const footerYear = document.getElementById('footerYear');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     10. GSAP + SCROLLTRIGGER ANIMATIONS (Progressive Enhancement)
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && typeof window.gsap !== 'undefined') {
    const { gsap } = window;
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Subtle entrance on hero blocks (never leaves elements invisible offline)
    gsap.from('.gs-hero-reveal', {
      y: 22,
      opacity: 0,
      duration: 0.65,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    gsap.from('.gs-hero-visual', {
      y: 26,
      opacity: 0,
      duration: 0.75,
      delay: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.utils.toArray('.gs-feature-row').forEach((row) => {
        gsap.from(row, {
          y: 28,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: row,
            start: 'top 84%',
            once: true
          }
        });
      });

      gsap.from('.gs-bento-card', {
        y: 24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.bento-grid',
          start: 'top 82%',
          once: true
        }
      });

      gsap.from('.gs-team-card', {
        y: 24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.team-grid',
          start: 'top 84%',
          once: true
        }
      });

      // Subtle parallax drift on background doodle illustrations
      gsap.to('.doodle-parallax-slow', {
        y: -36,
        ease: 'none',
        scrollTrigger: {
          trigger: 'body',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1
        }
      });

      gsap.to('.doodle-parallax-fast', {
        y: -72,
        ease: 'none',
        scrollTrigger: {
          trigger: 'body',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1
        }
      });

      // Animate dashed SVG connector strokes gently on scroll
      gsap.utils.toArray('.connector-path').forEach((path) => {
        gsap.fromTo(
          path,
          { strokeDashoffset: 80 },
          {
            strokeDashoffset: 0,
            duration: 1.1,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: path,
              start: 'top 88%',
              once: true
            }
          }
        );
      });
    }
  }
});
