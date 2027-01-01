/* ==========================================================================
   Kanso Search Web Worker — Sharded Full-Text Chinese & Fuzzy Search Engine
   Runs completely off the main thread; supports on-demand shard fetching,
   category-aware shard filtering, CJK bigram fuzzy matching & snippets.
   ========================================================================== */
(function () {
  'use strict';

  let manifest = null;
  let manifestPromise = null;
  const shardCache = new Map();
  let enableFuzzy = true;

  function fuzzyMatchScore(text, term) {
    if (!enableFuzzy || !text || !term || term.length < 2) return 0;
    let ti = 0;
    let firstIdx = -1;
    let lastIdx = -1;
    let consecutive = 0;
    let maxConsecutive = 0;
    for (let i = 0; i < text.length && ti < term.length; i++) {
      if (text[i] === term[ti]) {
        if (firstIdx === -1) firstIdx = i;
        if (lastIdx === i - 1) consecutive++;
        else consecutive = 1;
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

  function tokenize(raw) {
    const trimmed = (raw || '').trim().toLowerCase();
    return trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  }

  function expandHighlightTerms(tokens, corpusLower) {
    const terms = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      terms.push(tok);
      if (enableFuzzy && tok.length >= 3 && /[\u4e00-\u9fff]/.test(tok) && corpusLower.indexOf(tok) === -1) {
        for (let c = 0; c < tok.length - 1; c++) {
          const bg = tok.slice(c, c + 2);
          if (corpusLower.indexOf(bg) !== -1) terms.push(bg);
        }
      }
    }
    return Array.from(new Set(terms.filter((t) => t.length >= 1))).sort((a, b) => b.length - a.length);
  }

  function scorePost(p, rawLower, tokens) {
    const title = p._t;
    const category = p._c;
    const tags = p._g;
    const summary = p._s;
    const content = p._b;

    let score = 0;
    let matchedTokens = 0;

    if (rawLower.length >= 2) {
      if (title.indexOf(rawLower) !== -1) score += 120;
      if (tags.indexOf(rawLower) !== -1) score += 60;
      if (summary.indexOf(rawLower) !== -1) score += 45;
      if (content.indexOf(rawLower) !== -1) score += 35;
    }

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      let tokScore = 0;
      if (title.indexOf(tok) !== -1) tokScore += 60;
      if (category.indexOf(tok) !== -1) tokScore += 45;
      if (tags.indexOf(tok) !== -1) tokScore += 40;
      if (summary.indexOf(tok) !== -1) tokScore += 25;
      if (content.indexOf(tok) !== -1) tokScore += 18;

      if (tokScore === 0 && enableFuzzy) {
        const fz = Math.max(
          fuzzyMatchScore(title, tok) * 2,
          fuzzyMatchScore(tags, tok),
          fuzzyMatchScore(summary, tok)
        );
        if (fz > 0) {
          tokScore += fz;
        } else if (tok.length >= 3 && /[\u4e00-\u9fff]/.test(tok)) {
          let hits = 0;
          const total = tok.length - 1;
          const corpus = title + ' ' + summary + ' ' + content;
          for (let c = 0; c < total; c++) {
            if (corpus.indexOf(tok.slice(c, c + 2)) !== -1) hits++;
          }
          if (hits >= Math.ceil(total * 0.6)) {
            tokScore += Math.round((hits / total) * 20);
          }
        }
      }

      if (tokScore > 0) {
        matchedTokens++;
        score += tokScore;
      }
    }

    if (matchedTokens < tokens.length) return 0;
    return score;
  }

  function extractSnippet(p, terms) {
    const summary = (p.summary || '').trim();
    const content = (p.content || '').trim();
    if (!terms.length) return summary;
    const lowerContent = p._b;
    let firstPos = -1;
    for (let i = 0; i < terms.length; i++) {
      const pos = lowerContent.indexOf(terms[i]);
      if (pos !== -1 && (firstPos === -1 || pos < firstPos)) firstPos = pos;
    }
    if (firstPos !== -1 && content) {
      const start = Math.max(0, firstPos - 36);
      const end = Math.min(content.length, firstPos + 110);
      return (start > 0 ? '…' : '') + content.slice(start, end).trim() + (end < content.length ? '…' : '');
    }
    return summary || (content ? content.slice(0, 130) + '…' : '');
  }

  function prepareItems(list) {
    return list.map((p) => ({
      title: p.title || '',
      permalink: p.permalink || '',
      date: p.date || '',
      category: p.category || '',
      tags: Array.isArray(p.tags) ? p.tags : (p.tags ? [String(p.tags)] : []),
      summary: p.summary || '',
      content: p.content || '',
      _t: String(p.title || '').toLowerCase(),
      _c: String(p.category || '').toLowerCase(),
      _g: (Array.isArray(p.tags) ? p.tags.join(' ') : String(p.tags || '')).toLowerCase(),
      _s: String(p.summary || '').toLowerCase(),
      _b: String(p.content || '').toLowerCase()
    }));
  }

  async function ensureManifest(manifestUrl) {
    if (manifest) return manifest;
    if (!manifestPromise) {
      manifestPromise = fetch(manifestUrl)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          manifest = data && Array.isArray(data.shards) ? data : { total: 0, shards: [] };
          return manifest;
        })
        .catch(() => {
          manifest = { total: 0, shards: [] };
          return manifest;
        });
    }
    return manifestPromise;
  }

  async function loadShard(shard) {
    if (shardCache.has(shard.url)) return shardCache.get(shard.url);
    const p = fetch(shard.url)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => (Array.isArray(data) ? prepareItems(data) : []))
      .catch(() => []);
    shardCache.set(shard.url, p);
    return p;
  }

  async function runQuery(msg) {
    const { reqId, manifestUrl, query, category, maxResults, fuzzy } = msg;
    enableFuzzy = fuzzy !== false;
    const raw = (query || '').trim();
    const rawLower = raw.toLowerCase();
    const tokens = tokenize(raw);
    const catLower = (category || '').toLowerCase();

    const mf = await ensureManifest(manifestUrl);
    const shards = mf.shards || [];

    /* Category-aware shard pruning: skip shards without matching category */
    let targetShards = catLower
      ? shards.filter((s) => !Array.isArray(s.categories) || s.categories.some((c) => String(c).toLowerCase() === catLower))
      : shards;

    /* When query is empty and no category, only load the newest shard on demand! */
    if (!tokens.length && !catLower && targetShards.length > 1) {
      targetShards = targetShards.slice(0, 1);
    }

    const loadedLists = await Promise.all(targetShards.map(loadShard));
    const matches = [];

    for (let s = 0; s < loadedLists.length; s++) {
      const list = loadedLists[s];
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        if (catLower && p._c !== catLower) continue;
        if (!tokens.length) {
          matches.push({ post: p, score: 1 });
        } else {
          const sc = scorePost(p, rawLower, tokens);
          if (sc > 0) matches.push({ post: p, score: sc });
        }
      }
    }

    if (tokens.length) {
      matches.sort((a, b) => b.score - a.score);
    }

    const totalFound = matches.length;
    const limit = tokens.length ? (maxResults || 20) : 8;
    const items = matches.slice(0, limit).map(({ post: p }) => {
      const corpusLower = p._t + ' ' + p._s + ' ' + p._b + ' ' + p._g;
      const hlTerms = expandHighlightTerms(tokens, corpusLower);
      const snippet = extractSnippet(p, hlTerms);
      const matchedTags = hlTerms.length
        ? p.tags.filter((t) => hlTerms.some((term) => String(t).toLowerCase().indexOf(term) !== -1)).slice(0, 3)
        : [];
      return {
        title: p.title,
        permalink: p.permalink,
        date: p.date,
        category: p.category,
        snippet,
        matchedTags,
        hlTerms
      };
    });

    self.postMessage({
      type: 'results',
      reqId,
      totalIndexed: mf.total || totalFound,
      totalFound,
      items
    });
  }

  self.addEventListener('message', (e) => {
    const data = e.data || {};
    if (data.type === 'preload' && data.manifestUrl) {
      ensureManifest(data.manifestUrl).then((mf) => {
        if (mf.shards && mf.shards[0]) loadShard(mf.shards[0]);
      });
    } else if (data.type === 'search') {
      runQuery(data);
    }
  });
})();
