/* ==========================================================================
   Kanso（简素）Hugo Theme — Client Runtime (Zero Dependencies)
   ========================================================================== */
(function () {
  'use strict';

  /* === 0. Localized UI Strings === */
  function readI18n() {
    const fallback = {
      copied: 'Copied to clipboard',
      copyFailed: 'Copy failed, please copy manually',
      codeCopy: 'Copy',
      codeCopiedBtn: 'Copied ✓',
      codeCopiedToast: 'Code snippet copied',
      codeWrap: 'Wrap',
      codeNoWrap: 'No Wrap',
      codeWrapTitle: 'Toggle line wrap',
      focusMode: 'Focus Mode',
      focusModeExit: 'Exit Focus',
      lightboxAlt: 'Image preview',
      quoteFallbackFrom: 'Quote',
      searchLoading: 'Loading post index...',
      searchBadgePost: 'Post',
      searchBadgePage: 'Page',
      searchFoundTpl: 'Found __COUNT__ matching posts',
      searchTotalTpl: '__COUNT__ posts indexed',
      searchEmptyTpl: 'No results found for “__QUERY__”',
      searchEmptyHint: 'Try shorter keywords, another term, or pick a category below:',
      searchRetryAllCats: 'Search all categories',
      searchResetQuery: 'Reset search',
      searchSuggestCats: 'Popular categories:',
      searchRecentLabel: 'Recent searches',
      searchRecentClear: 'Clear',
      searchRecentRemove: 'Remove',
      staleNoticeTpl: 'This post was published __AGE__ ago. Some information may have changed; please refer to the latest details.',
      staleDaysTpl: '__COUNT__ days',
      staleMonthsTpl: '__COUNT__ months',
      staleYearsTpl: '__COUNT__ years',
      widgetShowMoreTpl: 'Show all (+__COUNT__)',
      widgetCollapse: 'Collapse',
      readingTimeFullTpl: '~__COUNT__ min read',
      archivesLoading: 'Loading archive...',
      moreCategoriesTpl: 'More (+__COUNT__)',
      allCategories: 'All Categories',
      collapseCategories: 'Collapse',
      extWarnSecure: 'HTTPS',
      extWarnInsecure: 'HTTP · Unencrypted',
      extWarnToggleOn: 'External warning: On',
      extWarnToggleOff: 'External warning: Off',
      extWarnEnabledToast: 'External link reminder enabled',
      extWarnDisabledToast: 'External link reminder disabled',
      langToggleShort: '中',
      langToggleFooter: '简体中文',
      langToggleAria: 'Switch interface language to Simplified Chinese',
      langToggleTitle: 'Switch to Simplified Chinese',
      langSwitchedToast: 'Interface language switched to English',
      lang: 'en',
      isCJK: false
    };
    const el = document.getElementById('kanso-i18n');
    if (!el || !el.textContent) return fallback;
    try {
      let parsed = JSON.parse(el.textContent);
      if (typeof parsed === 'string') parsed = JSON.parse(parsed);
      return Object.assign(fallback, parsed || {});
    } catch (_) {
      return fallback;
    }
  }

  let I18N = readI18n();
  let syncShortcutLabelsFn = null;
  let renderStaleNoticeFn = null;
  let syncFocusLabelsFn = null;
  let syncExtToggleFn = null;
  let syncCategoryLabelsFn = null;
  let syncCodeblockLabelsFn = null;
  let onQuoteLangChangeFn = null;
  let onSearchLangChangeFn = null;

  /* === 0.2 Runtime Bilingual UI Switcher (ZH-CN / EN) === */
  function readI18nConfig() {
    const el = document.getElementById('kanso-i18n-config');
    if (!el || !el.textContent) return null;
    try {
      let parsed = JSON.parse(el.textContent);
      if (typeof parsed === 'string') parsed = JSON.parse(parsed);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function interpolateTemplate(tpl, vars) {
    let out = String(tpl == null ? '' : tpl);
    if (!vars || typeof vars !== 'object') return out;
    Object.keys(vars).forEach((k) => {
      const val = String(vars[k] == null ? '' : vars[k]);
      out = out.split('{{ .' + k + ' }}').join(val).split('{{.' + k + '}}').join(val);
    });
    return out;
  }

  function initLanguageSwitcher() {
    const cfg = readI18nConfig();
    if (!cfg || !cfg.enable) return;

    const LANG_KEY = 'kanso-lang';
    const CACHE_PREFIX = 'kanso-i18n-pack:';
    const packs = cfg.packs && typeof cfg.packs === 'object' ? cfg.packs : {};
    const pageUrls = cfg.pageUrls && typeof cfg.pageUrls === 'object' ? cfg.pageUrls : {};
    const toggleBtns = document.querySelectorAll('[data-lang-toggle]');
    const memoryPacks = {};

    function normalizeLang(val) {
      const s = String(val || '').trim().toLowerCase().replace(/_/g, '-');
      if (s.indexOf('zh') === 0) return 'zh-cn';
      if (s.indexOf('en') === 0) return 'en';
      return '';
    }

    let currentLang = normalizeLang(cfg.defaultLang) || 'en';
    const initialTarget = normalizeLang(window.__kansoInitialLang);

    function syncLangToggleButtons() {
      toggleBtns.forEach((btn) => {
        if (I18N.langToggleAria) btn.setAttribute('aria-label', I18N.langToggleAria);
        if (I18N.langToggleTitle) btn.setAttribute('title', I18N.langToggleTitle);
        const shortEl = btn.querySelector('[data-lang-toggle-label]');
        if (shortEl && I18N.langToggleShort) shortEl.textContent = I18N.langToggleShort;
        const footerEl = btn.querySelector('[data-lang-toggle-footer-label]');
        if (footerEl && I18N.langToggleFooter) footerEl.textContent = I18N.langToggleFooter;
      });
    }

    function parseVars(raw) {
      if (!raw) return null;
      try {
        let parsed = JSON.parse(raw);
        if (typeof parsed === 'string') parsed = JSON.parse(parsed);
        return parsed && typeof parsed === 'object' ? parsed : null;
      } catch (_) {
        return null;
      }
    }

    function applyPackToDom(pack) {
      const strings = pack && pack.strings && typeof pack.strings === 'object' ? pack.strings : {};
      const lang = normalizeLang(pack.lang) || 'en';
      const isCJK = Boolean(pack.isCJK);
      currentLang = lang;

      document.documentElement.setAttribute('data-lang', lang);
      document.documentElement.lang = pack.htmlLang || (isCJK ? 'zh-CN' : 'en');

      const map = {
        copied: 'toast_copied',
        copyFailed: 'toast_copy_failed',
        codeCopy: 'code_copy',
        codeCopiedBtn: 'code_copied_btn',
        codeCopiedToast: 'code_copied_toast',
        codeWrap: 'code_wrap',
        codeNoWrap: 'code_nowrap',
        codeWrapTitle: 'code_wrap_title',
        focusMode: 'focus_mode',
        focusModeExit: 'focus_mode_exit',
        lightboxAlt: 'lightbox_aria',
        quoteFallbackFrom: 'quote_fallback_from',
        searchLoading: 'search_loading',
        searchBadgePost: 'search_badge_post',
        searchBadgePage: 'search_badge_page',
        searchEmptyHint: 'search_empty_hint',
        searchRetryAllCats: 'search_retry_all_cats',
        searchResetQuery: 'search_reset_query',
        searchSuggestCats: 'search_suggest_cats',
        searchRecentLabel: 'search_recent_label',
        searchRecentClear: 'search_recent_clear',
        searchRecentRemove: 'search_recent_remove',
        widgetCollapse: 'widget_collapse',
        archivesLoading: 'archives_loading',
        allCategories: 'filter_all_categories',
        collapseCategories: 'filter_collapse_categories',
        extWarnSecure: 'ext_warn_secure',
        extWarnInsecure: 'ext_warn_insecure',
        extWarnToggleOn: 'ext_warn_toggle_on',
        extWarnToggleOff: 'ext_warn_toggle_off',
        extWarnEnabledToast: 'ext_warn_enabled_toast',
        extWarnDisabledToast: 'ext_warn_disabled_toast',
        langToggleShort: 'lang_toggle_short',
        langToggleFooter: 'lang_toggle_footer',
        langToggleAria: 'lang_toggle_aria',
        langToggleTitle: 'lang_toggle_title',
        langSwitchedToast: 'lang_switched_toast'
      };
      Object.keys(map).forEach((prop) => {
        if (strings[map[prop]] != null) I18N[prop] = strings[map[prop]];
      });
      if (strings.search_found_count != null) I18N.searchFoundTpl = interpolateTemplate(strings.search_found_count, { Count: '__COUNT__' });
      if (strings.search_total_indexed != null) I18N.searchTotalTpl = interpolateTemplate(strings.search_total_indexed, { Count: '__COUNT__' });
      if (strings.search_no_results != null) I18N.searchEmptyTpl = interpolateTemplate(strings.search_no_results, { Query: '__QUERY__' });
      if (strings.stale_notice_text != null) I18N.staleNoticeTpl = interpolateTemplate(strings.stale_notice_text, { Age: '__AGE__' });
      if (strings.stale_days_unit != null) I18N.staleDaysTpl = interpolateTemplate(strings.stale_days_unit, { Count: '__COUNT__' });
      if (strings.stale_months_unit != null) I18N.staleMonthsTpl = interpolateTemplate(strings.stale_months_unit, { Count: '__COUNT__' });
      if (strings.stale_years_unit != null) I18N.staleYearsTpl = interpolateTemplate(strings.stale_years_unit, { Count: '__COUNT__' });
      if (strings.widget_show_more != null) I18N.widgetShowMoreTpl = interpolateTemplate(strings.widget_show_more, { Count: '__COUNT__' });
      if (strings.reading_time_full != null) I18N.readingTimeFullTpl = interpolateTemplate(strings.reading_time_full, { Count: '__COUNT__' });
      if (strings.filter_more_categories != null) I18N.moreCategoriesTpl = interpolateTemplate(strings.filter_more_categories, { Count: '__COUNT__' });
      I18N.lang = lang;
      I18N.isCJK = isCJK;

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (!key || strings[key] == null) return;
        const vars = parseVars(el.getAttribute('data-i18n-vars'));
        el.textContent = vars ? interpolateTemplate(strings[key], vars) : strings[key];
      });
      document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
        const key = el.getAttribute('data-i18n-aria');
        if (!key || strings[key] == null) return;
        const vars = parseVars(el.getAttribute('data-i18n-aria-vars'));
        el.setAttribute('aria-label', vars ? interpolateTemplate(strings[key], vars) : strings[key]);
      });
      document.querySelectorAll('[data-i18n-title]').forEach((el) => {
        const key = el.getAttribute('data-i18n-title');
        if (key && strings[key] != null) el.setAttribute('title', strings[key]);
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key && strings[key] != null) el.setAttribute('placeholder', strings[key]);
      });
      document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
        const key = el.getAttribute('data-i18n-alt');
        if (key && strings[key] != null) el.setAttribute('alt', strings[key]);
      });
      document.querySelectorAll('[data-i18n-copy-msg]').forEach((el) => {
        const key = el.getAttribute('data-i18n-copy-msg');
        if (key && strings[key] != null) el.setAttribute('data-copy-msg', strings[key]);
      });
      document.querySelectorAll('[data-i18n-shortcut-title]').forEach((el) => {
        const key = el.getAttribute('data-i18n-shortcut-title');
        if (key && strings[key] != null) el.setAttribute('data-shortcut-title', strings[key]);
      });

      syncLangToggleButtons();
      if (syncShortcutLabelsFn) syncShortcutLabelsFn();
      if (renderStaleNoticeFn) renderStaleNoticeFn();
      if (syncFocusLabelsFn) syncFocusLabelsFn();
      if (syncExtToggleFn) syncExtToggleFn();
      if (syncCategoryLabelsFn) syncCategoryLabelsFn();
      if (syncCodeblockLabelsFn) syncCodeblockLabelsFn();
      if (onQuoteLangChangeFn) onQuoteLangChangeFn(pack);
      if (onSearchLangChangeFn) onSearchLangChangeFn(strings);

      try {
        document.dispatchEvent(new CustomEvent('kanso:langchange', { detail: { lang, isCJK, strings, quotes: pack.quotes || [] } }));
      } catch (_) {}
    }

    async function loadPack(lang) {
      const url = packs[lang];
      if (!url) return null;
      if (memoryPacks[lang]) return memoryPacks[lang];
      try {
        const cached = localStorage.getItem(CACHE_PREFIX + url);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.strings) {
            memoryPacks[lang] = parsed;
            return parsed;
          }
        }
      } catch (_) {}
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const data = await res.json();
        if (data && data.strings) {
          memoryPacks[lang] = data;
          try {
            localStorage.setItem(CACHE_PREFIX + url, JSON.stringify(data));
          } catch (_) {}
          return data;
        }
      } catch (_) {}
      return null;
    }

    async function switchTo(lang, notify) {
      const target = normalizeLang(lang);
      if (!target) return;
      try {
        localStorage.setItem(LANG_KEY, target);
      } catch (_) {}

      /* In Hugo multilingual mode, navigate to real translated page if available */
      const curPageNorm = normalizeLang(cfg.defaultLang);
      if (pageUrls[target] && target !== curPageNorm) {
        window.location.assign(pageUrls[target]);
        return;
      }

      const pack = await loadPack(target);
      if (!pack) return;
      applyPackToDom(pack);
      if (notify && I18N.langSwitchedToast) showToast(I18N.langSwitchedToast);
    }

    syncLangToggleButtons();
    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = currentLang === 'zh-cn' ? 'en' : 'zh-cn';
        switchTo(next, true);
      });
    });

    if (initialTarget && initialTarget !== currentLang && !pageUrls[initialTarget]) {
      switchTo(initialTarget, false);
    }
  }

  /* === 0.5 OS-Aware Search Shortcut Display === */
  function isMacOS() {
    const p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || '';
    return /mac|iphone|ipad|ipod/i.test(p);
  }

  function initShortcutLabels() {
    const shortcut = isMacOS() ? '⌘ + K' : 'Ctrl + K';
    syncShortcutLabelsFn = () => {
      document.querySelectorAll('[data-shortcut-kbd]').forEach((el) => {
        el.textContent = shortcut;
      });
      document.querySelectorAll('[data-shortcut-title]').forEach((el) => {
        const base = el.getAttribute('data-shortcut-title') || '';
        if (base) el.setAttribute('title', base + ' (' + shortcut + ')');
      });
    };
    syncShortcutLabelsFn();
  }

  /* === 0.6 Scroll Position Restoration on Back / Forward Navigation === */
  function initScrollRestoration() {
    const STORE_KEY = 'kanso-scroll-positions';
    const pageKey = window.location.pathname + window.location.search;

    function readMap() {
      try {
        const raw = sessionStorage.getItem(STORE_KEY);
        const obj = raw ? JSON.parse(raw) : {};
        return obj && typeof obj === 'object' ? obj : {};
      } catch (_) {
        return {};
      }
    }

    function saveCurrentScroll() {
      try {
        const map = readMap();
        map[pageKey] = Math.max(0, Math.round(window.scrollY || document.documentElement.scrollTop || 0));
        const keys = Object.keys(map);
        if (keys.length > 40) {
          delete map[keys[0]];
        }
        sessionStorage.setItem(STORE_KEY, JSON.stringify(map));
      } catch (_) {}
    }

    function restoreIfBackNav(force) {
      if (window.location.hash) return;
      let isBackForward = Boolean(force);
      if (!isBackForward && window.performance && performance.getEntriesByType) {
        const nav = performance.getEntriesByType('navigation')[0];
        if (nav && nav.type === 'back_forward') isBackForward = true;
      }
      if (!isBackForward) return;
      const map = readMap();
      const targetY = map[pageKey];
      if (typeof targetY !== 'number' || targetY <= 0) return;

      const apply = () => {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      };
      window.requestAnimationFrame(() => {
        apply();
        setTimeout(apply, 120);
      });
    }

    let saveTimer = null;
    window.addEventListener('scroll', () => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveCurrentScroll, 120);
    }, { passive: true });
    window.addEventListener('pagehide', saveCurrentScroll);
    window.addEventListener('beforeunload', saveCurrentScroll);
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest('a[href]')) saveCurrentScroll();
    }, { capture: true });

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) restoreIfBackNav(true);
    });
    window.addEventListener('popstate', () => restoreIfBackNav(true));
    restoreIfBackNav(false);
  }

  /* === 1. Toast Notification === */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('kanso-toast');
    const msgEl = document.getElementById('kanso-toast-msg');
    if (!toast || !msgEl) return;
    msgEl.textContent = message || I18N.copied;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  /* === 2. Clipboard Helper (with Fallback) === */
  function copyText(text, successMsg) {
    if (!text) return;
    const onSuccess = () => showToast(successMsg || I18N.copied);
    const fallbackCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        onSuccess();
      } catch (err) {
        showToast(I18N.copyFailed);
      }
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  /* === 3. Dark / Light Theme Toggle (Brief Color Transition + Comment Sync) === */
  let themeTransitionTimer = null;
  function triggerThemeTransition() {
    document.documentElement.classList.add('kanso-theme-transition');
    clearTimeout(themeTransitionTimer);
    themeTransitionTimer = setTimeout(() => {
      document.documentElement.classList.remove('kanso-theme-transition');
    }, 280);
  }

  function syncCommentTheme(isDark) {
    const giscusFrame = document.querySelector('iframe.giscus-frame');
    if (giscusFrame && giscusFrame.contentWindow) {
      giscusFrame.contentWindow.postMessage(
        { giscus: { setConfig: { theme: isDark ? 'dark' : 'light' } } },
        'https://giscus.app'
      );
    }
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }

  function initThemeToggle() {
    const toggleBtn = document.getElementById('kanso-theme-toggle');
    if (toggleBtn) toggleBtn.addEventListener('click', () => {
      triggerThemeTransition();
      const isDark = document.documentElement.classList.toggle('dark');
      try {
        localStorage.setItem('kanso-theme', isDark ? 'dark' : 'light');
      } catch (_) {}
      syncCommentTheme(isDark);
    });

    if (window.matchMedia && document.documentElement.dataset.kansoAppearance === 'auto') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onMediaChange = (e) => {
        try {
          if (localStorage.getItem('kanso-theme')) return;
        } catch (_) {}
        triggerThemeTransition();
        document.documentElement.classList.toggle('dark', e.matches);
        syncCommentTheme(e.matches);
      };
      if (mq.addEventListener) mq.addEventListener('change', onMediaChange);
    }
  }

  /* === 4. Reading Progress Bar & TOC Progress Percentage === */
  function initReadingProgress() {
    const bar = document.getElementById('reading-progress-bar');
    const progressBadges = document.querySelectorAll('[data-toc-progress]');
    if (!bar && !progressBadges.length) return;

    let ticking = false;
    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      if (bar) bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      const pct = Math.round(ratio * 100) + '%';
      progressBadges.forEach((el) => { el.textContent = pct; });
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* === 4.4 Live Article Timeliness / Stale Notice === */
  function initStaleNotice() {
    const notice = document.querySelector('[data-stale-notice]');
    if (!notice) return;
    const textEl = notice.querySelector('[data-stale-text]');
    const publishedRaw = notice.getAttribute('data-published') || '';
    const thresholdDays = Math.max(1, parseInt(notice.getAttribute('data-stale-days') || '180', 10) || 180);
    const publishedMs = Date.parse(publishedRaw);
    if (!publishedMs || Number.isNaN(publishedMs)) return;

    const render = () => {
      const ageDays = Math.floor((Date.now() - publishedMs) / 86400000);
      if (ageDays < thresholdDays) {
        notice.hidden = true;
        return;
      }

      let ageLabel;
      if (ageDays >= 365) {
        const years = Math.floor(ageDays / 365);
        const months = Math.floor((ageDays % 365) / 30);
        ageLabel = String(I18N.staleYearsTpl).replace('__COUNT__', String(years));
        if (months > 0) {
          ageLabel += ' ' + String(I18N.staleMonthsTpl).replace('__COUNT__', String(months));
        }
      } else {
        ageLabel = String(I18N.staleDaysTpl).replace('__COUNT__', String(ageDays));
      }

      if (textEl) {
        textEl.textContent = String(I18N.staleNoticeTpl).replace('__AGE__', ageLabel);
      }
      notice.hidden = false;
    };
    renderStaleNoticeFn = render;
    render();
  }

  /* === 4.5 Focus Reading Mode (Desktop Only — Hidden on Mobile) === */
  function initFocusReading() {
    const buttons = document.querySelectorAll('[data-focus-toggle]');
    if (!buttons.length) return;

    function applyFocus(enabled) {
      document.body.classList.toggle('kanso-focus-reading', enabled);
      buttons.forEach((btn) => {
        btn.classList.toggle('is-active', enabled);
        btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        const label = btn.querySelector('[data-focus-label]');
        if (label) label.textContent = enabled ? I18N.focusModeExit : I18N.focusMode;
      });
    }
    syncFocusLabelsFn = () => applyFocus(document.body.classList.contains('kanso-focus-reading'));

    let initial = false;
    try {
      initial = localStorage.getItem('kanso-focus-reading') === '1';
    } catch (_) {}
    if (initial && window.innerWidth >= 1024) applyFocus(true);

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = !document.body.classList.contains('kanso-focus-reading');
        applyFocus(next);
        try {
          localStorage.setItem('kanso-focus-reading', next ? '1' : '0');
        } catch (_) {}
      });
    });
  }

  /* === 4.6 Back to Top Floating Button === */
  function initBackToTop() {
    const buttons = document.querySelectorAll('[data-back-to-top]');
    if (!buttons.length) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ticking = false;
    const update = () => {
      const show = (window.scrollY || document.documentElement.scrollTop) > 300;
      buttons.forEach((btn) => btn.classList.toggle('is-visible', show));
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    });
  }

  /* === 5. Quote / Hitokoto Widget (Optional Live API + Local Fallback) === */
  function initHitokoto() {
    const widget = document.querySelector('[data-hitokoto-widget]');
    if (!widget) return;

    let apiUrl = (widget.getAttribute('data-hitokoto-api') || '').trim();
    const configApiUrl = (widget.getAttribute('data-hitokoto-config-api') || apiUrl).trim();
    const textEl = widget.querySelector('[data-hitokoto-text]');
    const fromEl = widget.querySelector('[data-hitokoto-from]');
    const refreshBtn = widget.querySelector('[data-hitokoto-refresh]');
    const fallbackScript = widget.querySelector('[data-hitokoto-fallback]');

    let fallbackQuotes = [];
    if (fallbackScript && fallbackScript.textContent) {
      try {
        let parsed = JSON.parse(fallbackScript.textContent);
        if (typeof parsed === 'string') parsed = JSON.parse(parsed);
        if (Array.isArray(parsed)) fallbackQuotes = parsed;
      } catch (_) {}
    }

    let fallbackIdx = 0;
    let loading = false;

    function renderQuote(text, from) {
      if (textEl && text) {
        textEl.textContent = I18N.isCJK ? ('「' + text + '」') : ('“' + text + '”');
      }
      if (fromEl) fromEl.textContent = from ? '— ' + from : '';
    }

    function useFallback() {
      if (!fallbackQuotes.length) return;
      fallbackIdx = (fallbackIdx + 1) % fallbackQuotes.length;
      const item = fallbackQuotes[fallbackIdx];
      if (item) renderQuote(item.text, item.from);
    }

    onQuoteLangChangeFn = (pack) => {
      if (Array.isArray(pack && pack.quotes) && pack.quotes.length) {
        fallbackQuotes = pack.quotes;
        fallbackIdx = 0;
        renderQuote(fallbackQuotes[0].text, fallbackQuotes[0].from);
      }
      apiUrl = I18N.isCJK ? configApiUrl : '';
      widget.setAttribute('data-hitokoto-api', apiUrl);
    };

    async function fetchHitokoto(isManual) {
      if (!apiUrl || !I18N.isCJK) {
        if (isManual) {
          if (refreshBtn) {
            refreshBtn.classList.add('is-spinning');
            setTimeout(() => refreshBtn.classList.remove('is-spinning'), 320);
          }
          useFallback();
        }
        return;
      }
      if (loading) return;
      loading = true;
      if (refreshBtn && isManual) refreshBtn.classList.add('is-spinning');
      try {
        const sep = apiUrl.indexOf('?') === -1 ? '?' : '&';
        const res = await fetch(apiUrl + sep + '_t=' + Date.now(), {
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (data && data.hitokoto) {
          const fromParts = [];
          if (data.from_who) fromParts.push(data.from_who);
          if (data.from) fromParts.push(data.from);
          renderQuote(data.hitokoto, fromParts.join(' · ') || I18N.quoteFallbackFrom);
        } else if (isManual) {
          useFallback();
        }
      } catch (_) {
        if (isManual) useFallback();
      } finally {
        loading = false;
        if (refreshBtn) {
          setTimeout(() => refreshBtn.classList.remove('is-spinning'), 360);
        }
      }
    }

    if (apiUrl) {
      /* Defer Hitokoto network fetch until idle after load so it never competes with LCP */
      const scheduleHitokoto = () => {
        if ('requestIdleCallback' in window) {
          window.requestIdleCallback(() => fetchHitokoto(false), { timeout: 2500 });
        } else {
          setTimeout(() => fetchHitokoto(false), 1200);
        }
      };
      if (document.readyState === 'complete') scheduleHitokoto();
      else window.addEventListener('load', scheduleHitokoto, { once: true });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => fetchHitokoto(true));
    }
  }

  /* === 6. Sharded Web Worker Full-Text Search (On-Demand + Main-Thread Fallback) === */
  function initSearchModal() {
    const modal = document.getElementById('kanso-search-modal');
    const input = document.getElementById('kanso-search-input');
    const resultsEl = document.getElementById('kanso-search-results');
    const countEl = document.getElementById('kanso-search-count');
    const catsEl = document.getElementById('kanso-search-cats');
    const recentEl = document.getElementById('kanso-search-recent');
    const triggers = document.querySelectorAll('[data-open-search]');
    const closers = document.querySelectorAll('[data-close-search]');
    if (!modal || !input || !resultsEl) return;

    const RECENT_KEY = 'kanso-recent-searches';
    const manifestUrl = modal.getAttribute('data-manifest-url') || '';
    const workerUrl = modal.getAttribute('data-worker-url') || '';
    const totalPostsHint = parseInt(modal.getAttribute('data-total-posts') || '0', 10) || 0;
    const enableFuzzy = modal.getAttribute('data-fuzzy') !== 'false';
    const maxResults = Math.max(1, parseInt(modal.getAttribute('data-max-results') || '20', 10) || 20);
    const maxRecent = Math.max(0, parseInt(modal.getAttribute('data-recent-limit') || '6', 10));

    function parseJsonScript(id) {
      const el = document.getElementById(id);
      if (!el || !el.textContent) return null;
      try {
        let parsed = JSON.parse(el.textContent);
        if (typeof parsed === 'string') parsed = JSON.parse(parsed);
        return Array.isArray(parsed) ? parsed : null;
      } catch (_) {
        return null;
      }
    }

    const quickLinks = parseJsonScript('kanso-search-quick') || [];
    onSearchLangChangeFn = (strings) => {
      if (!strings || typeof strings !== 'object') return;
      quickLinks.forEach((item) => {
        if (item.titleKey && strings[item.titleKey] != null) item.title = strings[item.titleKey];
        if (item.subKey && strings[item.subKey] != null) item.sub = strings[item.subKey];
        if (item.badgeKey && strings[item.badgeKey] != null) item.badge = strings[item.badgeKey];
      });
      if (modal.classList.contains('is-open')) renderResults(input.value);
    };
    let worker = null;
    let workerBroken = false;
    let reqSeq = 0;
    let selectedIndex = -1;
    let activeCategory = '';

    /* Main-thread shard cache (used as fallback if Web Worker is unavailable) */
    let fallbackManifest = null;
    const fallbackShards = new Map();

    const availableCategories = catsEl
      ? Array.from(catsEl.querySelectorAll('[data-search-cat]'))
          .map((b) => b.getAttribute('data-search-cat') || '')
          .filter(Boolean)
          .slice(0, 5)
      : [];

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function escapeRegExp(str) {
      return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function setCategory(cat) {
      activeCategory = cat || '';
      if (catsEl) {
        catsEl.querySelectorAll('[data-search-cat]').forEach((b) => {
          b.classList.toggle('is-active', (b.getAttribute('data-search-cat') || '') === activeCategory);
        });
      }
    }

    function getRecentSearches() {
      if (maxRecent === 0) return [];
      try {
        const raw = localStorage.getItem(RECENT_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list.filter((s) => typeof s === 'string' && s.trim()).slice(0, maxRecent) : [];
      } catch (_) {
        return [];
      }
    }

    function saveRecentSearch(query) {
      if (maxRecent === 0) return;
      const q = (query || '').trim();
      if (q.length < 1) return;
      const list = getRecentSearches().filter((item) => item.toLowerCase() !== q.toLowerCase());
      list.unshift(q);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, maxRecent)));
      } catch (_) {}
    }

    function removeRecentSearch(term) {
      const list = getRecentSearches().filter((item) => item !== term);
      try {
        if (list.length) localStorage.setItem(RECENT_KEY, JSON.stringify(list));
        else localStorage.removeItem(RECENT_KEY);
      } catch (_) {}
      renderRecent();
    }

    function clearRecentSearches() {
      try {
        localStorage.removeItem(RECENT_KEY);
      } catch (_) {}
      renderRecent();
    }

    function renderRecent() {
      if (!recentEl) return;
      const q = (input.value || '').trim();
      const list = getRecentSearches();
      if (q || !list.length) {
        recentEl.hidden = true;
        recentEl.innerHTML = '';
        return;
      }
      recentEl.hidden = false;
      recentEl.innerHTML =
        '<div class="kanso-search-recent-head">' +
          '<span class="kanso-search-recent-title t-micro">' + escapeHtml(I18N.searchRecentLabel) + '</span>' +
          '<button type="button" class="kanso-search-recent-clear t-micro" data-clear-recent>' + escapeHtml(I18N.searchRecentClear) + '</button>' +
        '</div>' +
        '<div class="kanso-search-recent-list">' +
          list.map((term) =>
            '<span class="kanso-search-recent-chip-wrap">' +
              '<button type="button" class="kanso-search-recent-chip t-micro" data-recent-term="' + escapeHtml(term) + '">' + escapeHtml(term) + '</button>' +
              '<button type="button" class="kanso-search-recent-del t-micro" data-recent-del="' + escapeHtml(term) + '" aria-label="' + escapeHtml(I18N.searchRecentRemove) + '">×</button>' +
            '</span>'
          ).join('') +
        '</div>';
    }

    function highlightText(text, terms) {
      const safe = escapeHtml(text);
      if (!terms || !terms.length || !safe) return safe;
      const pattern = new RegExp('(' + terms.map(escapeRegExp).join('|') + ')', 'gi');
      return safe.replace(pattern, '<mark class="kanso-search-hl">$1</mark>');
    }

    function tokenize(raw) {
      const trimmed = (raw || '').trim().toLowerCase();
      return trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    }

    function fuzzyMatchScore(text, term) {
      if (!enableFuzzy || !text || !term || term.length < 2) return 0;
      let ti = 0, firstIdx = -1, lastIdx = -1, consecutive = 0, maxConsecutive = 0;
      for (let i = 0; i < text.length && ti < term.length; i++) {
        if (text[i] === term[ti]) {
          if (firstIdx === -1) firstIdx = i;
          consecutive = (lastIdx === i - 1) ? consecutive + 1 : 1;
          if (consecutive > maxConsecutive) maxConsecutive = consecutive;
          lastIdx = i;
          ti++;
        }
      }
      if (ti < term.length) return 0;
      const span = lastIdx - firstIdx + 1;
      if (span > Math.max(term.length * 4, 24)) return 0;
      return Math.max(2, Math.round((term.length / span) * 12) + maxConsecutive * 2);
    }

    function renderEmptySuggestions(raw) {
      const emptyMsg = String(I18N.searchEmptyTpl).replace('__QUERY__', escapeHtml(raw || activeCategory));
      const actions = [];
      if (activeCategory) {
        actions.push('<button type="button" class="kanso-search-retry-btn t-caption" data-search-retry-all>' + escapeHtml(I18N.searchRetryAllCats) + '</button>');
      }
      if (raw) {
        actions.push('<button type="button" class="kanso-search-retry-btn t-caption" data-search-reset>' + escapeHtml(I18N.searchResetQuery) + '</button>');
      }
      const suggestCats = availableCategories.filter((c) => c !== activeCategory).slice(0, 5);
      const catRow = suggestCats.length
        ? '<div class="kanso-search-suggest-row t-micro">' +
            '<span class="kanso-search-suggest-label">' + escapeHtml(I18N.searchSuggestCats) + '</span>' +
            suggestCats.map((c) =>
              '<button type="button" class="kanso-search-suggest-chip t-micro" data-search-suggest-cat="' + escapeHtml(c) + '">' + escapeHtml(c) + '</button>'
            ).join('') +
          '</div>'
        : '';

      resultsEl.innerHTML =
        '<div class="kanso-search-empty kanso-search-empty-box">' +
          '<div class="kanso-search-empty-title t-sm">' + emptyMsg + '</div>' +
          '<div class="kanso-search-empty-hint t-caption">' + escapeHtml(I18N.searchEmptyHint) + '</div>' +
          (actions.length ? '<div class="kanso-search-empty-actions">' + actions.join('') + '</div>' : '') +
          catRow +
        '</div>';
    }

    function paintSearchPayload(payload, raw) {
      const tokens = tokenize(raw);
      selectedIndex = -1;

      const postItems = (payload.items || []).map((item) => {
        const hl = item.hlTerms || tokens;
        const tagsHtml = item.matchedTags && item.matchedTags.length
          ? '<div class="kanso-search-item-tags t-micro font-mono">' +
              item.matchedTags.map((t) => '<span>#' + highlightText(t, hl) + '</span>').join('') +
            '</div>'
          : '';
        return {
          titleHtml: highlightText(item.title, hl),
          subHtml: (item.date ? '<span>' + escapeHtml(item.date) + '</span>' : '') +
            (item.snippet ? (item.date ? ' · ' : '') + highlightText(item.snippet, hl) : ''),
          tagsHtml,
          badge: item.category || I18N.searchBadgePost,
          url: item.permalink
        };
      });

      const quickItems = activeCategory
        ? []
        : quickLinks
            .filter((item) => {
              if (!tokens.length) return true;
              const hay = [item.title, item.sub, item.badge].join(' ').toLowerCase();
              return tokens.every((t) => hay.indexOf(t) !== -1 || fuzzyMatchScore(hay, t) > 0);
            })
            .map((item) => ({
              titleHtml: highlightText(item.title, tokens),
              subHtml: item.sub ? highlightText(item.sub, tokens) : '',
              tagsHtml: '',
              badge: item.badge || I18N.searchBadgePage,
              url: item.url
            }));

      const all = [...postItems, ...quickItems];
      const totalIdx = payload.totalIndexed || totalPostsHint;

      if (countEl) {
        countEl.textContent = tokens.length || activeCategory
          ? String(I18N.searchFoundTpl).replace('__COUNT__', String(payload.totalFound || 0))
          : String(I18N.searchTotalTpl).replace('__COUNT__', String(totalIdx));
      }

      if (all.length === 0) {
        renderEmptySuggestions(raw);
        return;
      }

      resultsEl.innerHTML = all
        .map((item, idx) => (
          '<a href="' + escapeHtml(item.url) + '" class="kanso-search-item" data-search-idx="' + idx + '">' +
            '<div style="min-width:0;flex:1;">' +
              '<div class="kanso-search-item-title t-sm">' + item.titleHtml + '</div>' +
              (item.subHtml ? '<div class="kanso-search-item-sub t-caption tabular-nums-strict">' + item.subHtml + '</div>' : '') +
              item.tagsHtml +
            '</div>' +
            '<span class="kanso-search-item-badge t-micro">' + escapeHtml(item.badge) + '</span>' +
          '</a>'
        ))
        .join('');
    }

    function ensureWorker() {
      if (worker || workerBroken || !workerUrl || typeof Worker === 'undefined') return worker;
      try {
        worker = new Worker(workerUrl);
        worker.addEventListener('message', (e) => {
          const data = e.data || {};
          if (data.type === 'results' && data.reqId === reqSeq) {
            paintSearchPayload(data, (input.value || '').trim());
          }
        });
        worker.addEventListener('error', () => {
          workerBroken = true;
          try { worker.terminate(); } catch (_) {}
          worker = null;
          runFallbackSearch(reqSeq, (input.value || '').trim());
        });
      } catch (_) {
        workerBroken = true;
        worker = null;
      }
      return worker;
    }

    async function runFallbackSearch(myReqId, raw) {
      if (!manifestUrl) {
        paintSearchPayload({ totalIndexed: 0, totalFound: 0, items: [] }, raw);
        return;
      }
      if (!fallbackManifest) {
        try {
          const r = await fetch(manifestUrl);
          fallbackManifest = r.ok ? await r.json() : { total: 0, shards: [] };
        } catch (_) {
          fallbackManifest = { total: 0, shards: [] };
        }
      }
      const tokens = tokenize(raw);
      const rawLower = raw.toLowerCase();
      const catLower = activeCategory.toLowerCase();
      let targetShards = (fallbackManifest.shards || []);
      if (catLower) {
        targetShards = targetShards.filter((s) => !Array.isArray(s.categories) || s.categories.some((c) => String(c).toLowerCase() === catLower));
      } else if (!tokens.length && targetShards.length > 1) {
        targetShards = targetShards.slice(0, 1);
      }

      const lists = await Promise.all(targetShards.map((s) => {
        if (!fallbackShards.has(s.url)) {
          fallbackShards.set(s.url, fetch(s.url).then((r) => (r.ok ? r.json() : [])).catch(() => []));
        }
        return fallbackShards.get(s.url);
      }));
      if (myReqId !== reqSeq) return;

      const matches = [];
      lists.forEach((list) => {
        (list || []).forEach((p) => {
          const c = String(p.category || '').toLowerCase();
          if (catLower && c !== catLower) return;
          if (!tokens.length) {
            matches.push({ p, score: 1 });
            return;
          }
          const t = String(p.title || '').toLowerCase();
          const g = (Array.isArray(p.tags) ? p.tags.join(' ') : String(p.tags || '')).toLowerCase();
          const s = String(p.summary || '').toLowerCase();
          const b = String(p.content || '').toLowerCase();
          let score = 0;
          let hitAll = true;
          for (let i = 0; i < tokens.length; i++) {
            const tok = tokens[i];
            let ts = 0;
            if (t.indexOf(tok) !== -1) ts += 60;
            if (c.indexOf(tok) !== -1) ts += 45;
            if (g.indexOf(tok) !== -1) ts += 40;
            if (s.indexOf(tok) !== -1) ts += 25;
            if (b.indexOf(tok) !== -1) ts += 18;
            if (ts === 0 && enableFuzzy) {
              ts = Math.max(fuzzyMatchScore(t, tok) * 2, fuzzyMatchScore(g, tok), fuzzyMatchScore(s, tok));
            }
            if (ts === 0) { hitAll = false; break; }
            score += ts;
          }
          if (hitAll) {
            if (rawLower.length >= 2 && t.indexOf(rawLower) !== -1) score += 100;
            matches.push({ p, score });
          }
        });
      });

      if (tokens.length) matches.sort((a, b) => b.score - a.score);
      const items = matches.slice(0, tokens.length ? maxResults : 8).map(({ p }) => {
        const content = String(p.content || '');
        let snippet = String(p.summary || '');
        if (tokens.length && content) {
          const pos = content.toLowerCase().indexOf(tokens[0]);
          if (pos !== -1) {
            const st = Math.max(0, pos - 36);
            const en = Math.min(content.length, pos + 110);
            snippet = (st > 0 ? '…' : '') + content.slice(st, en).trim() + (en < content.length ? '…' : '');
          }
        }
        return {
          title: p.title,
          permalink: p.permalink,
          date: p.date,
          category: p.category,
          snippet,
          matchedTags: Array.isArray(p.tags) && tokens.length ? p.tags.filter((tg) => tokens.some((tk) => String(tg).toLowerCase().indexOf(tk) !== -1)).slice(0, 3) : [],
          hlTerms: tokens
        };
      });

      paintSearchPayload({
        totalIndexed: fallbackManifest.total || matches.length,
        totalFound: matches.length,
        items
      }, raw);
    }

    function renderResults(query) {
      const raw = (query || '').trim();
      renderRecent();
      const myReqId = ++reqSeq;
      const w = ensureWorker();
      if (w && manifestUrl) {
        if (!resultsEl.innerHTML) {
          resultsEl.innerHTML = '<div class="kanso-search-empty t-sm">' + escapeHtml(I18N.searchLoading) + '</div>';
        }
        w.postMessage({
          type: 'search',
          reqId: myReqId,
          manifestUrl,
          query: raw,
          category: activeCategory,
          maxResults,
          fuzzy: enableFuzzy
        });
      } else {
        runFallbackSearch(myReqId, raw);
      }
    }

    function openModal() {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      input.value = '';
      const w = ensureWorker();
      if (w && manifestUrl) w.postMessage({ type: 'preload', manifestUrl });
      renderResults('');
      setTimeout(() => input.focus(), 40);
    }

    function closeModal() {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    function moveSelection(delta) {
      const items = resultsEl.querySelectorAll('.kanso-search-item');
      if (!items.length) return;
      selectedIndex = (selectedIndex + delta + items.length) % items.length;
      items.forEach((el, i) => {
        el.classList.toggle('is-selected', i === selectedIndex);
        if (i === selectedIndex) el.scrollIntoView({ block: 'nearest' });
      });
    }

    if (catsEl) {
      catsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-search-cat]');
        if (!btn) return;
        setCategory(btn.getAttribute('data-search-cat') || '');
        renderResults(input.value);
        input.focus();
      });
    }

    if (recentEl) {
      recentEl.addEventListener('click', (e) => {
        if (e.target.closest('[data-clear-recent]')) {
          clearRecentSearches();
          return;
        }
        const delBtn = e.target.closest('[data-recent-del]');
        if (delBtn) {
          removeRecentSearch(delBtn.getAttribute('data-recent-del') || '');
          return;
        }
        const chip = e.target.closest('[data-recent-term]');
        if (chip) {
          input.value = chip.getAttribute('data-recent-term') || '';
          renderResults(input.value);
          input.focus();
        }
      });
    }

    resultsEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-search-retry-all]')) {
        setCategory('');
        renderResults(input.value);
        input.focus();
        return;
      }
      if (e.target.closest('[data-search-reset]')) {
        input.value = '';
        setCategory('');
        renderResults('');
        input.focus();
        return;
      }
      const catChip = e.target.closest('[data-search-suggest-cat]');
      if (catChip) {
        input.value = '';
        setCategory(catChip.getAttribute('data-search-suggest-cat') || '');
        renderResults('');
        input.focus();
        return;
      }
      const link = e.target.closest('.kanso-search-item');
      if (link && input.value.trim()) {
        saveRecentSearch(input.value.trim());
      }
    });

    triggers.forEach((btn) => btn.addEventListener('click', openModal));
    closers.forEach((btn) => btn.addEventListener('click', closeModal));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    input.addEventListener('input', () => renderResults(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveSelection(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveSelection(-1);
      } else if (e.key === 'Enter') {
        const active = resultsEl.querySelector('.kanso-search-item.is-selected') || resultsEl.querySelector('.kanso-search-item');
        if (input.value.trim()) saveRecentSearch(input.value.trim());
        if (active && active.href) {
          e.preventDefault();
          window.location.href = active.href;
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.classList.contains('is-open')) {
          closeModal();
        } else {
          openModal();
        }
      } else if (e.key === 'Escape') {
        closeModal();
      }
    });
  }

  /* === 7. Lightbox Image Preview (Keyboard Prev/Next Switching + Zoom Controls) === */
  function initLightbox() {
    const lightbox = document.getElementById('kanso-lightbox');
    const stageEl = document.getElementById('kanso-lightbox-stage');
    const imgEl = document.getElementById('kanso-lightbox-img');
    const captionEl = document.getElementById('kanso-lightbox-caption');
    const closeBtn = document.getElementById('kanso-lightbox-close');
    const zoomInBtn = document.getElementById('kanso-lightbox-zoom-in');
    const zoomOutBtn = document.getElementById('kanso-lightbox-zoom-out');
    const zoomResetBtn = document.getElementById('kanso-lightbox-zoom-reset');
    const prevBtn = document.getElementById('kanso-lightbox-prev');
    const nextBtn = document.getElementById('kanso-lightbox-next');
    const counterEl = document.getElementById('kanso-lightbox-counter');
    if (!lightbox || !imgEl) return;

    const gallery = [];
    let currentIndex = -1;
    let scale = 1;
    const MIN_SCALE = 0.5;
    const MAX_SCALE = 3;

    function applyZoom(nextScale) {
      scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(nextScale * 100) / 100));
      imgEl.style.transform = 'scale(' + scale + ')';
      imgEl.classList.toggle('is-zoomed', scale > 1);
      if (stageEl) stageEl.classList.toggle('is-zoomed', scale > 1);
      if (zoomResetBtn) zoomResetBtn.textContent = Math.round(scale * 100) + '%';
    }

    function showSlide(idx) {
      if (!gallery.length) return;
      currentIndex = (idx + gallery.length) % gallery.length;
      const item = gallery[currentIndex];
      imgEl.src = item.src;
      imgEl.alt = item.caption || I18N.lightboxAlt;
      applyZoom(1);
      if (captionEl) {
        captionEl.textContent = item.caption || '';
        captionEl.style.display = item.caption ? 'block' : 'none';
      }
      const multi = gallery.length > 1;
      if (prevBtn) prevBtn.hidden = !multi;
      if (nextBtn) nextBtn.hidden = !multi;
      if (counterEl) {
        counterEl.hidden = !multi;
        if (multi) counterEl.textContent = (currentIndex + 1) + ' / ' + gallery.length;
      }
    }

    function openAt(idx) {
      if (idx < 0 || idx >= gallery.length) return;
      showSlide(idx);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      if (!lightbox.classList.contains('is-open')) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      applyZoom(1);
    }

    function registerTrigger(el, getItem) {
      const idx = gallery.length;
      gallery.push(getItem());
      el.addEventListener('click', () => {
        gallery[idx] = getItem();
        if (gallery[idx].src) openAt(idx);
      });
    }

    document.querySelectorAll('[data-lightbox]').forEach((el) => {
      registerTrigger(el, () => {
        const img = el.tagName === 'IMG' ? el : el.querySelector('img');
        const src = el.getAttribute('data-lightbox-src') || (img && img.currentSrc) || (img && img.src) || '';
        const caption = el.getAttribute('data-lightbox-caption') || (img && img.alt) || '';
        return { src, caption };
      });
    });

    document.querySelectorAll('.kanso-prose img').forEach((img) => {
      if (img.closest('[data-lightbox]') || img.closest('a')) return;
      img.style.cursor = 'zoom-in';
      registerTrigger(img, () => ({
        src: img.currentSrc || img.src || '',
        caption: img.title || img.alt || ''
      }));
    });

    imgEl.addEventListener('click', () => {
      applyZoom(scale > 1 ? 1 : 1.75);
    });

    if (stageEl) {
      stageEl.addEventListener('wheel', (e) => {
        if (!lightbox.classList.contains('is-open')) return;
        e.preventDefault();
        applyZoom(scale + (e.deltaY < 0 ? 0.25 : -0.25));
      }, { passive: false });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));
    if (zoomInBtn) zoomInBtn.addEventListener('click', () => applyZoom(scale + 0.25));
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => applyZoom(scale - 0.25));
    if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => applyZoom(1));
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    window.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
        e.preventDefault();
        showSlide(currentIndex - 1);
      } else if (e.key === 'ArrowRight' && gallery.length > 1) {
        e.preventDefault();
        showSlide(currentIndex + 1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        applyZoom(scale + 0.25);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        applyZoom(scale - 0.25);
      } else if (e.key === '0') {
        e.preventDefault();
        applyZoom(1);
      }
    });
  }

  /* === 8. Prose Enhancements (Tables, Codeblocks, Copy & Line-Wrap Toggle) === */
  function initProseEnhancements() {
    document.querySelectorAll('.kanso-prose table').forEach((table) => {
      if (table.parentElement && table.parentElement.classList.contains('kanso-table-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'kanso-table-wrap';
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });

    document.querySelectorAll('.kanso-prose .highlight, .kanso-prose > pre').forEach((block) => {
      if (block.closest('.kanso-codeblock')) return;
      const codeEl = block.querySelector('code');
      let lang = 'code';
      if (codeEl && codeEl.className) {
        const m = codeEl.className.match(/language-([a-zA-Z0-9_-]+)/);
        if (m) lang = m[1];
      }
      const wrapper = document.createElement('div');
      wrapper.className = 'kanso-codeblock';
      wrapper.innerHTML =
        '<div class="kanso-codeblock-header">' +
          '<div class="kanso-codeblock-dots">' +
            '<span class="kanso-dot kanso-dot-red"></span>' +
            '<span class="kanso-dot kanso-dot-amber"></span>' +
            '<span class="kanso-dot kanso-dot-green"></span>' +
            '<span class="kanso-codeblock-lang t-micro font-mono">' + lang.toUpperCase() + '</span>' +
          '</div>' +
          '<div class="kanso-codeblock-actions">' +
            '<button type="button" class="kanso-code-action-btn t-micro font-mono" data-toggle-wrap aria-pressed="false" title="' + I18N.codeWrapTitle + '">' + I18N.codeWrap + '</button>' +
            '<button type="button" class="kanso-code-copy-btn t-micro font-mono" data-copy-code>' + I18N.codeCopy + '</button>' +
          '</div>' +
        '</div>';
      block.parentNode.insertBefore(wrapper, block);
      wrapper.appendChild(block);
    });

    document.addEventListener('click', (e) => {
      const wrapBtn = e.target.closest('[data-toggle-wrap]');
      if (wrapBtn) {
        const container = wrapBtn.closest('.kanso-codeblock');
        if (container) {
          const wrapped = container.classList.toggle('is-wrapped');
          wrapBtn.classList.toggle('is-active', wrapped);
          wrapBtn.setAttribute('aria-pressed', wrapped ? 'true' : 'false');
          wrapBtn.textContent = wrapped ? I18N.codeNoWrap : I18N.codeWrap;
        }
        return;
      }

      const codeBtn = e.target.closest('[data-copy-code]');
      if (codeBtn) {
        const container = codeBtn.closest('.kanso-codeblock');
        const codeEl = container && container.querySelector('pre');
        if (codeEl) {
          copyText(codeEl.innerText, I18N.codeCopiedToast);
          codeBtn.textContent = I18N.codeCopiedBtn;
          codeBtn.classList.add('is-copied');
          if (codeBtn._copyTimer) clearTimeout(codeBtn._copyTimer);
          codeBtn._copyTimer = setTimeout(() => {
            codeBtn.textContent = I18N.codeCopy;
            codeBtn.classList.remove('is-copied');
            codeBtn._copyTimer = null;
          }, 1800);
        }
        return;
      }

      const textBtn = e.target.closest('[data-copy-text]');
      if (textBtn) {
        const value = textBtn.getAttribute('data-copy-text');
        const msg = textBtn.getAttribute('data-copy-msg') || I18N.copied;
        copyText(value, msg);
        return;
      }

      const targetBtn = e.target.closest('[data-copy-target]');
      if (targetBtn) {
        const targetId = targetBtn.getAttribute('data-copy-target');
        const targetEl = targetId && document.getElementById(targetId);
        if (targetEl) {
          const msg = targetBtn.getAttribute('data-copy-msg') || I18N.copied;
          copyText(targetEl.textContent.trim(), msg);
        }
      }
    });
    syncCodeblockLabelsFn = () => {
      document.querySelectorAll('.kanso-codeblock [data-toggle-wrap]').forEach((btn) => {
        const wrapped = btn.closest('.kanso-codeblock').classList.contains('is-wrapped');
        btn.textContent = wrapped ? I18N.codeNoWrap : I18N.codeWrap;
        btn.setAttribute('title', I18N.codeWrapTitle);
      });
      document.querySelectorAll('.kanso-codeblock [data-copy-code]').forEach((btn) => {
        if (!btn.classList.contains('is-copied')) btn.textContent = I18N.codeCopy;
      });
    };
  }

  /* === 9. Year-Sharded On-Demand Archives === */
  function initArchiveFilter() {
    const root = document.querySelector('[data-archives-root]');
    const filterBar = document.querySelector('[data-archive-filters]');
    if (!filterBar) return;

    const showReadingTime = !root || root.getAttribute('data-show-reading-time') !== 'false';
    const buttons = Array.from(filterBar.querySelectorAll('[data-year-filter]'));
    const sections = Array.from(document.querySelectorAll('[data-archive-year]'));

    function esc(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    async function loadYearSection(sec) {
      if (!sec || sec.getAttribute('data-loaded') === 'true' || sec.getAttribute('data-loading') === 'true') return;
      const shardUrl = sec.getAttribute('data-year-shard');
      const itemsBox = sec.querySelector('[data-archive-items]');
      if (!shardUrl || !itemsBox) return;

      sec.setAttribute('data-loading', 'true');
      itemsBox.innerHTML = '<div class="t-caption" style="color:var(--text-muted);padding:0.5rem 0;">' + esc(I18N.archivesLoading) + '</div>';
      try {
        const res = await fetch(shardUrl);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const list = await res.json();
        itemsBox.innerHTML = (Array.isArray(list) ? list : []).map((item) => (
          '<div class="kanso-timeline-item">' +
            '<span class="kanso-timeline-dot" aria-hidden="true"></span>' +
            '<a href="' + esc(item.url) + '" class="kanso-timeline-card">' +
              '<div class="kanso-timeline-card-meta">' +
                '<div class="kanso-timeline-card-left">' +
                  '<time class="kanso-date-chip font-mono t-caption tabular-nums-strict" datetime="' + esc(item.isoDate) + '">' + esc(item.date) + '</time>' +
                  (item.category ? '<span class="kanso-cat-badge t-micro">' + esc(item.category) + '</span>' : '') +
                '</div>' +
                (showReadingTime && item.readingTime
                  ? '<span class="t-micro tabular-nums-strict" style="color:var(--text-faint);" data-i18n="reading_time_full" data-i18n-vars="' + esc(JSON.stringify({ Count: item.readingTime })) + '">' + esc(String(I18N.readingTimeFullTpl).replace('__COUNT__', String(item.readingTime))) + '</span>'
                  : '') +
              '</div>' +
              '<div class="kanso-timeline-card-title t-h4">' + esc(item.title) + '</div>' +
              (item.excerpt ? '<p class="kanso-timeline-card-excerpt t-sm">' + esc(item.excerpt) + '</p>' : '') +
            '</a>' +
          '</div>'
        )).join('');
        sec.setAttribute('data-loaded', 'true');
      } catch (_) {
        sec.removeAttribute('data-loading');
      } finally {
        sec.removeAttribute('data-loading');
      }
    }

    function selectYear(year, updateUrl) {
      buttons.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-year-filter') === year));
      sections.forEach((sec) => {
        const secYear = sec.getAttribute('data-archive-year');
        const show = year === 'all' || secYear === year;
        sec.classList.toggle('is-hidden', !show);
        if (show && sec.getAttribute('data-loaded') === 'false') {
          loadYearSection(sec);
        }
      });
      if (updateUrl && window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        if (year === 'all') url.searchParams.delete('year');
        else url.searchParams.set('year', year);
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectYear(btn.getAttribute('data-year-filter') || 'all', true);
      });
    });

    sections.forEach((sec) => {
      sec.addEventListener('click', (e) => {
        if (e.target.closest('[data-load-year]')) loadYearSection(sec);
      });
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !entry.target.classList.contains('is-hidden')) {
            loadYearSection(entry.target);
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '260px 0px' });
      sections.forEach((sec) => {
        if (sec.getAttribute('data-loaded') === 'false') io.observe(sec);
      });
    }

    /* Honor ?year=YYYY deep link */
    try {
      const qYear = new URLSearchParams(window.location.search).get('year');
      if (qYear && buttons.some((b) => b.getAttribute('data-year-filter') === qYear)) {
        selectYear(qYear, false);
      }
    } catch (_) {}
  }

  /* === 9.5 Direct Page Jump Pagination === */
  function initPageJump() {
    document.querySelectorAll('[data-page-jump]').forEach((form) => {
      const input = form.querySelector('input[type="number"]');
      const upBtn = form.querySelector('[data-page-step="up"]');
      const downBtn = form.querySelector('[data-page-step="down"]');
      const total = parseInt(form.getAttribute('data-total-pages') || '1', 10) || 1;
      const current = parseInt(form.getAttribute('data-current-page') || (input && input.value) || '1', 10) || 1;
      let urls = {};

      const mapScript = form.querySelector('script[data-page-map]');
      const rawMap = (mapScript && mapScript.textContent)
        || form.getAttribute('data-page-map')
        || form.getAttribute('data-page-urls')
        || '';
      if (rawMap && rawMap.trim().charAt(0) !== '#') {
        try {
          let parsed = JSON.parse(rawMap);
          if (typeof parsed === 'string') parsed = JSON.parse(parsed);
          if (parsed && typeof parsed === 'object') urls = parsed;
        } catch (_) {}
      }

      const clamp = (val) => Math.min(total, Math.max(1, val));

      function resolvePageUrl(target) {
        const key = String(target);
        if (urls[key]) return urls[key];
        const values = Object.values(urls);
        for (let i = 0; i < values.length; i++) {
          const m = String(values[i] || '').match(/^(.*\/page\/)\d+(\/?.*)$/);
          if (m) return m[1] + key + m[2];
        }
        return '';
      }

      function getCurrentVal() {
        const raw = input ? String(input.value || '').trim() : '';
        if (!raw) return clamp(current);
        const parsed = parseInt(raw, 10);
        return Number.isNaN(parsed) ? clamp(current) : clamp(parsed);
      }

      function syncStepButtons() {
        if (!input) return;
        const val = getCurrentVal();
        if (upBtn) upBtn.disabled = val >= total;
        if (downBtn) downBtn.disabled = val <= 1;
      }

      function stepBy(delta) {
        if (!input) return;
        const next = clamp(getCurrentVal() + delta);
        input.value = String(next);
        syncStepButtons();
        input.focus({ preventScroll: true });
      }

      if (upBtn) upBtn.addEventListener('click', () => stepBy(1));
      if (downBtn) downBtn.addEventListener('click', () => stepBy(-1));

      if (input) {
        input.addEventListener('focus', () => {
          try { input.select(); } catch (_) {}
        });
        input.addEventListener('input', syncStepButtons);
        input.addEventListener('change', () => {
          input.value = String(getCurrentVal());
          syncStepButtons();
        });
        input.addEventListener('blur', () => {
          if (input.value !== '') {
            input.value = String(getCurrentVal());
          }
          syncStepButtons();
        });
      }

      syncStepButtons();

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!input) return;
        const target = getCurrentVal();
        input.value = String(target);
        syncStepButtons();
        const dest = resolvePageUrl(target);
        if (dest) window.location.assign(dest);
      });
    });
  }

  /* === 9.6 Sticky Header Scroll Shadow === */
  function initHeaderScrollShadow() {
    const header = document.querySelector('.kanso-header');
    if (!header) return;
    let ticking = false;
    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* === 9.7 External Link Leave Warning (Site-Configurable + Visitor Toggle) === */
  function initExternalLinkGuard() {
    const modal = document.getElementById('kanso-ext-modal');
    if (!modal) return;

    const hostEl = document.getElementById('kanso-ext-host');
    const protoEl = document.getElementById('kanso-ext-proto');
    const urlEl = document.getElementById('kanso-ext-url');
    const copyBtn = document.getElementById('kanso-ext-copy');
    const confirmBtn = document.getElementById('kanso-ext-confirm');
    const skipCheck = document.getElementById('kanso-ext-skip-check');
    const closeBtns = modal.querySelectorAll('[data-close-ext-modal]');
    const toggleBtns = document.querySelectorAll('[data-extlink-toggle]');
    const cfgScript = document.getElementById('kanso-ext-config');

    const cfg = { allowUserToggle: true, newTab: true, whitelist: [], siteHost: '' };
    if (cfgScript && cfgScript.textContent) {
      try {
        let parsed = JSON.parse(cfgScript.textContent);
        if (typeof parsed === 'string') parsed = JSON.parse(parsed);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.allowUserToggle === 'boolean') cfg.allowUserToggle = parsed.allowUserToggle;
          if (typeof parsed.newTab === 'boolean') cfg.newTab = parsed.newTab;
          if (Array.isArray(parsed.whitelist)) cfg.whitelist = parsed.whitelist;
          if (typeof parsed.siteHost === 'string') cfg.siteHost = parsed.siteHost;
        }
      } catch (_) {}
    }

    const STORAGE_KEY = 'kanso-ext-warn-disabled';
    const MULTI_PART_TLDS = new Set([
      'com.cn', 'net.cn', 'org.cn', 'gov.cn', 'edu.cn', 'ac.cn',
      'co.uk', 'org.uk', 'ac.uk', 'gov.uk',
      'co.jp', 'ne.jp', 'or.jp', 'go.jp', 'ac.jp',
      'com.hk', 'org.hk', 'edu.hk', 'gov.hk',
      'com.tw', 'org.tw', 'edu.tw', 'gov.tw', 'idv.tw',
      'com.au', 'net.au', 'org.au', 'edu.au',
      'com.sg', 'co.kr', 'com.br', 'com.my', 'co.nz', 'co.in', 'com.mx', 'co.za', 'com.tr',
      'github.io', 'gitlab.io', 'pages.dev', 'vercel.app', 'netlify.app', 'workers.dev',
      'onrender.com', 'herokuapp.com', 'blogspot.com', 'wordpress.com', 'eu.org'
    ]);

    function getRegistrableDomain(hostname) {
      const h = String(hostname || '').trim().toLowerCase().replace(/\.+$/, '');
      if (!h || h === 'localhost' || h.indexOf(':') !== -1 || /^\d+(\.\d+){3}$/.test(h)) return '';
      const parts = h.split('.').filter(Boolean);
      if (parts.length < 2) return '';
      const last2 = parts.slice(-2).join('.');
      if (MULTI_PART_TLDS.has(last2)) {
        return parts.length >= 3 ? parts.slice(-3).join('.') : '';
      }
      return last2;
    }

    function matchesDomain(hostname, domain) {
      const h = String(hostname || '').toLowerCase().replace(/\.+$/, '');
      const d = String(domain || '').toLowerCase().replace(/\.+$/, '');
      return Boolean(h && d) && (h === d || h.endsWith('.' + d));
    }

    const autoTrustedRoots = [];
    const curHostRoot = getRegistrableDomain(window.location.hostname);
    if (curHostRoot) autoTrustedRoots.push(curHostRoot);
    const cfgHostRoot = getRegistrableDomain(cfg.siteHost);
    if (cfgHostRoot && !/^example\.(com|org|net)$/.test(cfgHostRoot) && autoTrustedRoots.indexOf(cfgHostRoot) === -1) {
      autoTrustedRoots.push(cfgHostRoot);
    }

    const normalizedWhitelist = cfg.whitelist
      .map((item) => String(item || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, ''))
      .filter(Boolean);

    function isGuardEnabled() {
      if (!cfg.allowUserToggle) return true;
      try {
        return localStorage.getItem(STORAGE_KEY) !== '1';
      } catch (_) {
        return true;
      }
    }

    function syncToggleButtons() {
      const enabled = isGuardEnabled();
      toggleBtns.forEach((btn) => {
        btn.textContent = enabled ? I18N.extWarnToggleOn : I18N.extWarnToggleOff;
        btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        btn.classList.toggle('is-off', !enabled);
      });
    }
    syncExtToggleFn = syncToggleButtons;

    function setGuardEnabled(enabled, notify) {
      if (!cfg.allowUserToggle) return;
      try {
        if (enabled) localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, '1');
      } catch (_) {}
      syncToggleButtons();
      if (notify) {
        showToast(enabled ? I18N.extWarnEnabledToast : I18N.extWarnDisabledToast);
      }
    }

    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setGuardEnabled(!isGuardEnabled(), true);
      });
    });
    syncToggleButtons();

    function isTrustedHost(hostname) {
      const h = String(hostname || '').toLowerCase().replace(/\.+$/, '');
      const curHost = (window.location.hostname || '').toLowerCase().replace(/\.+$/, '');
      if (curHost && h === curHost) return true;
      if (autoTrustedRoots.some((root) => matchesDomain(h, root))) return true;
      return normalizedWhitelist.some((domain) => matchesDomain(h, domain));
    }

    function parseExternalUrl(rawHref) {
      if (!rawHref) return null;
      const trimmed = rawHref.trim();
      if (!trimmed || trimmed.charAt(0) === '#') return null;
      let parsed;
      try {
        parsed = new URL(trimmed, window.location.href);
      } catch (_) {
        return null;
      }
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      if (!parsed.hostname) return null;
      if (isTrustedHost(parsed.hostname)) return null;
      return parsed;
    }

    let pendingHref = '';
    let pendingNewTab = true;
    let lastFocus = null;

    function openModal(parsed, openInNewTab, triggerEl) {
      pendingHref = parsed.href;
      pendingNewTab = openInNewTab;
      lastFocus = triggerEl || document.activeElement;

      if (hostEl) hostEl.textContent = parsed.hostname;
      if (protoEl) {
        const secure = parsed.protocol === 'https:';
        protoEl.textContent = secure ? I18N.extWarnSecure : I18N.extWarnInsecure;
        protoEl.classList.toggle('is-secure', secure);
        protoEl.classList.toggle('is-insecure', !secure);
      }
      if (urlEl) urlEl.textContent = parsed.href;
      if (copyBtn) copyBtn.setAttribute('data-copy-text', parsed.href);
      if (skipCheck) skipCheck.checked = false;

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (confirmBtn) setTimeout(() => confirmBtn.focus(), 20);
    }

    function closeModal(restoreFocus) {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      pendingHref = '';
      if (restoreFocus && lastFocus && typeof lastFocus.focus === 'function') {
        try { lastFocus.focus(); } catch (_) {}
      }
      lastFocus = null;
    }

    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!isGuardEnabled()) return;
      const link = e.target && e.target.closest('a[href]');
      if (!link) return;
      if (link.closest('#kanso-ext-modal') || link.hasAttribute('data-no-ext-warn') || link.hasAttribute('download')) return;

      const parsed = parseExternalUrl(link.getAttribute('href') || '');
      if (!parsed) return;

      e.preventDefault();
      openModal(parsed, cfg.newTab || link.target === '_blank', link);
    });

    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        if (!pendingHref) {
          closeModal(false);
          return;
        }
        const targetUrl = pendingHref;
        const openInNewTab = pendingNewTab;
        if (cfg.allowUserToggle && skipCheck && skipCheck.checked) {
          setGuardEnabled(false, false);
        }
        closeModal(false);
        if (openInNewTab) {
          const win = window.open(targetUrl, '_blank', 'noopener,noreferrer');
          if (!win) window.location.assign(targetUrl);
        } else {
          window.location.assign(targetUrl);
        }
      });
    }

    closeBtns.forEach((btn) => btn.addEventListener('click', () => closeModal(true)));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(true);
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal(true);
      }
    });
  }

  /* === 10. Zero-Lag Category Filter Drawer & Collapsible Sidebar Widgets === */
  function initCategoryToggle() {
    const syncList = [];
    syncCategoryLabelsFn = () => syncList.forEach((fn) => fn());

    document.querySelectorAll('[data-toggle-categories]').forEach((btn) => {
      const bar = btn.closest('[data-filter-bar]');
      if (!bar) return;
      const drawer = bar.querySelector('.kanso-cat-extra-drawer');
      const labelEl = btn.querySelector('[data-toggle-label]');
      const extraCount = btn.getAttribute('data-extra-count') || '';
      const getCollapsedLabel = () => extraCount
        ? String(I18N.moreCategoriesTpl).replace('__COUNT__', extraCount)
        : I18N.allCategories;
      syncList.push(() => {
        const expanded = bar.classList.contains('is-cats-expanded');
        if (labelEl) labelEl.textContent = expanded ? I18N.collapseCategories : getCollapsedLabel();
      });

      btn.addEventListener('click', () => {
        const expanded = bar.classList.toggle('is-cats-expanded');
        btn.classList.toggle('is-expanded', expanded);
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        if (drawer) drawer.setAttribute('aria-hidden', expanded ? 'false' : 'true');
        if (labelEl) labelEl.textContent = expanded ? I18N.collapseCategories : getCollapsedLabel();
      });
    });

    document.querySelectorAll('[data-collapse-toggle]').forEach((btn) => {
      const widget = btn.closest('[data-collapsible]');
      if (!widget) return;
      const body = widget.querySelector('.kanso-cat-list, .kanso-tag-cloud');
      const labelEl = btn.querySelector('[data-collapse-label]');
      const extraCount = btn.getAttribute('data-extra-count') || '';
      const getCollapsedLabel = () => String(I18N.widgetShowMoreTpl).replace('__COUNT__', extraCount);
      syncList.push(() => {
        const expanded = widget.classList.contains('is-expanded');
        if (labelEl) labelEl.textContent = expanded ? I18N.widgetCollapse : getCollapsedLabel();
      });

      let animTimer = null;
      btn.addEventListener('click', () => {
        clearTimeout(animTimer);
        const isExpanded = widget.classList.contains('is-expanded');
        if (!body) {
          const next = widget.classList.toggle('is-expanded');
          btn.setAttribute('aria-expanded', next ? 'true' : 'false');
          if (labelEl) labelEl.textContent = next ? I18N.widgetCollapse : getCollapsedLabel();
          return;
        }

        const startHeight = body.offsetHeight;
        if (!isExpanded) {
          widget.classList.remove('is-collapsing');
          widget.classList.add('is-expanded');
          const endHeight = body.scrollHeight;
          body.style.maxHeight = startHeight + 'px';
          body.offsetHeight;
          body.style.maxHeight = endHeight + 'px';
          btn.setAttribute('aria-expanded', 'true');
          if (labelEl) labelEl.textContent = I18N.widgetCollapse;
          animTimer = setTimeout(() => {
            body.style.maxHeight = '';
          }, 270);
        } else {
          body.style.maxHeight = startHeight + 'px';
          widget.classList.remove('is-expanded');
          const collapsedHeight = body.scrollHeight;
          widget.classList.add('is-collapsing');
          body.offsetHeight;
          body.style.maxHeight = collapsedHeight + 'px';
          btn.setAttribute('aria-expanded', 'false');
          if (labelEl) labelEl.textContent = getCollapsedLabel();
          animTimer = setTimeout(() => {
            widget.classList.remove('is-collapsing');
            body.style.maxHeight = '';
          }, 260);
        }
      });
    });
  }

  /* === 11. Configurable-Level Sticky TOC (H1–H5) + Scroll-Spy + Mobile Bottom Sheet === */
  function initTocScrollSpy() {
    const tocTargets = Array.from(document.querySelectorAll('[data-toc-target]'));
    const prose = document.querySelector('.kanso-prose');
    if (!tocTargets.length || !prose) return;

    const firstTarget = tocTargets[0];
    const startLevel = Math.max(1, Math.min(6, parseInt(firstTarget.getAttribute('data-toc-start') || '1', 10) || 1));
    const endLevel = Math.max(startLevel, Math.min(6, parseInt(firstTarget.getAttribute('data-toc-end') || '5', 10) || 5));

    const selectors = [];
    for (let lvl = startLevel; lvl <= endLevel; lvl++) {
      selectors.push('h' + lvl);
    }
    const headings = Array.from(prose.querySelectorAll(selectors.join(',')));

    const drawer = document.getElementById('kanso-toc-drawer');
    const drawerPanel = drawer && drawer.querySelector('.kanso-toc-drawer-panel');
    const drawerHead = drawer && drawer.querySelector('.kanso-toc-drawer-head');
    const drawerHandle = drawer && drawer.querySelector('.kanso-toc-drawer-handle');
    const openBtns = document.querySelectorAll('[data-toc-open]');
    const closeBtns = document.querySelectorAll('[data-toc-close]');

    if (!headings.length) {
      document.querySelectorAll('.kanso-toc-widget, [data-toc-open]').forEach((el) => {
        el.style.display = 'none';
      });
      return;
    }

    const usedIds = new Set();
    let minLevel = 6;
    const items = headings.map((h, idx) => {
      if (!h.id) {
        let base = (h.textContent || ('section-' + (idx + 1)))
          .trim()
          .toLowerCase()
          .replace(/[^\w\u4e00-\u9fff-]+/g, '-')
          .replace(/^-+|-+$/g, '') || ('section-' + (idx + 1));
        let candidate = base;
        let n = 2;
        while (usedIds.has(candidate) || document.getElementById(candidate)) {
          candidate = base + '-' + n++;
        }
        h.id = candidate;
      }
      usedIds.add(h.id);
      const lvl = parseInt(h.tagName.slice(1), 10);
      if (lvl < minLevel) minLevel = lvl;
      const cleanTitle = (h.textContent || '').replace(/\s*\{[^{}]*\.wp-block-heading[^{}]*\}/g, '').trim();
      return { heading: h, id: h.id, level: lvl, text: cleanTitle };
    });

    const linkGroups = [];
    tocTargets.forEach((target, tIdx) => {
      const navEl = document.createElement('nav');
      if (tIdx === 0) navEl.id = 'TableOfContents';
      const rootUl = document.createElement('ul');
      navEl.appendChild(rootUl);

      const links = items.map((item) => {
        const depth = Math.min(5, Math.max(0, item.level - minLevel));
        const li = document.createElement('li');
        li.className = 'kanso-toc-item kanso-toc-depth-' + depth;
        const a = document.createElement('a');
        a.href = '#' + encodeURIComponent(item.id);
        a.textContent = item.text;
        li.appendChild(a);
        rootUl.appendChild(li);
        return a;
      });

      target.innerHTML = '';
      target.appendChild(navEl);
      linkGroups.push(links);
    });

    /* Mobile TOC Bottom Sheet interactions + swipe-down to close */
    function openDrawer() {
      if (!drawer) return;
      if (drawerPanel) drawerPanel.style.transform = '';
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      openBtns.forEach((b) => b.setAttribute('aria-expanded', 'true'));
      document.body.style.overflow = 'hidden';
      const activeInDrawer = drawer.querySelector('a.is-active');
      if (activeInDrawer) activeInDrawer.scrollIntoView({ block: 'center' });
    }

    function closeDrawer() {
      if (!drawer || !drawer.classList.contains('is-open')) return;
      if (drawerPanel) drawerPanel.style.transform = '';
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      openBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
      document.body.style.overflow = '';
    }

    openBtns.forEach((b) => b.addEventListener('click', openDrawer));
    closeBtns.forEach((b) => b.addEventListener('click', closeDrawer));
    if (drawer) {
      drawer.addEventListener('click', (e) => {
        if (e.target.closest('a')) closeDrawer();
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeDrawer();
      });

      /* Touch drag-down gesture on bottom-sheet handle / header */
      const dragZone = [drawerHandle, drawerHead].filter(Boolean);
      let startY = 0;
      let deltaY = 0;
      dragZone.forEach((zone) => {
        zone.addEventListener('touchstart', (e) => {
          if (!e.touches.length) return;
          startY = e.touches[0].clientY;
          deltaY = 0;
          if (drawerPanel) drawerPanel.style.transition = 'none';
        }, { passive: true });
        zone.addEventListener('touchmove', (e) => {
          if (!e.touches.length || !drawerPanel) return;
          deltaY = Math.max(0, e.touches[0].clientY - startY);
          drawerPanel.style.transform = 'translateY(' + deltaY + 'px)';
        }, { passive: true });
        zone.addEventListener('touchend', () => {
          if (drawerPanel) drawerPanel.style.transition = '';
          if (deltaY > 70) {
            closeDrawer();
          } else if (drawerPanel) {
            drawerPanel.style.transform = '';
          }
          deltaY = 0;
        });
      });
    }

    /* Scroll-spy across both desktop TOC and mobile bottom-sheet TOC */
    let ticking = false;
    let lastActiveIdx = -1;
    const onScroll = () => {
      const scrollPos = window.scrollY + 130;
      let activeIdx = 0;
      for (let i = 0; i < items.length; i++) {
        const top = items[i].heading.getBoundingClientRect().top + window.scrollY;
        if (top <= scrollPos) activeIdx = i;
      }
      if (activeIdx !== lastActiveIdx) {
        lastActiveIdx = activeIdx;
        linkGroups.forEach((links) => {
          links.forEach((l, i) => l.classList.toggle('is-active', i === activeIdx));
          const activeLink = links[activeIdx];
          if (activeLink && activeLink.offsetParent !== null) {
            const scroller = activeLink.closest('.kanso-toc-nav');
            if (scroller && scroller.scrollHeight > scroller.clientHeight) {
              const linkTop = activeLink.offsetTop;
              const targetScroll = linkTop - scroller.clientHeight * 0.4;
              scroller.scrollTop = Math.max(0, targetScroll);
            }
          }
        });
      }
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });
    onScroll();
  }

  /* === Boot === */
  document.addEventListener('DOMContentLoaded', () => {
    I18N = readI18n();
    initShortcutLabels();
    initScrollRestoration();
    initThemeToggle();
    initReadingProgress();
    initStaleNotice();
    initFocusReading();
    initBackToTop();
    initHitokoto();
    initSearchModal();
    initLightbox();
    initProseEnhancements();
    initArchiveFilter();
    initPageJump();
    initHeaderScrollShadow();
    initExternalLinkGuard();
    initCategoryToggle();
    initTocScrollSpy();
    initLanguageSwitcher();
  });
})();
