/* Watson Offline Knowledge Index v1.0
   Local-only IndexedDB knowledge store with fast in-memory search.
   No network calls. Designed for InspectAI.
*/
(function (global) {
  'use strict';

  const DB_NAME = 'inspectai_watson_knowledge';
  const DB_VERSION = 1;
  const STORE = 'records';
  const META = 'meta';
  const CACHE_LIMIT = 256;

  const state = {
    db: null,
    records: [],
    inverted: new Map(),
    cache: new Map(),
    ready: false,
    version: '1.0.0'
  };

  const normalize = value => String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9.\-\s/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const tokenize = value => [...new Set(normalize(value).split(' ').filter(t => t.length > 1))];

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'id' });
          store.createIndex('area', 'area', { unique: false });
          store.createIndex('component', 'component', { unique: false });
          store.createIndex('jurisdiction', 'jurisdiction', { unique: false });
          store.createIndex('edition', 'edition', { unique: false });
          store.createIndex('kind', 'kind', { unique: false });
        }
        if (!db.objectStoreNames.contains(META)) db.createObjectStore(META, { keyPath: 'key' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function tx(storeName, mode, action) {
    return new Promise((resolve, reject) => {
      const transaction = state.db.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      let result;
      try { result = action(store); } catch (error) { reject(error); return; }
      transaction.oncomplete = () => resolve(result && result.result !== undefined ? result.result : result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error('IndexedDB transaction aborted'));
    });
  }

  function recordText(record) {
    return [record.title, record.area, record.component, record.summary, record.guidance,
      record.recommendation, record.section, record.edition, record.jurisdiction,
      ...(record.keywords || []), ...(record.aliases || [])].join(' ');
  }

  function rebuildIndex(records) {
    state.records = records || [];
    state.inverted.clear();
    state.cache.clear();
    state.records.forEach((record, i) => {
      tokenize(recordText(record)).forEach(token => {
        if (!state.inverted.has(token)) state.inverted.set(token, []);
        state.inverted.get(token).push(i);
      });
    });
    state.ready = true;
  }

  function scoreRecord(record, tokens, context) {
    const haystack = normalize(recordText(record));
    let score = 0;
    for (const token of tokens) {
      if (normalize(record.title).includes(token)) score += 12;
      if (normalize(record.component).includes(token)) score += 10;
      if (normalize(record.area).includes(token)) score += 8;
      if ((record.keywords || []).some(k => normalize(k).includes(token))) score += 7;
      if (haystack.includes(token)) score += 2;
    }
    if (context.area && normalize(record.area) === normalize(context.area)) score += 15;
    if (context.component && normalize(record.component) === normalize(context.component)) score += 18;
    if (context.jurisdiction && normalize(record.jurisdiction).includes(normalize(context.jurisdiction))) score += 8;
    if (context.edition && normalize(record.edition) === normalize(context.edition)) score += 6;
    return score;
  }

  async function seed(records, options = {}) {
    if (!Array.isArray(records)) throw new TypeError('records must be an array');
    const cleaned = records.filter(r => r && r.id).map(r => ({
      kind: 'knowledge', jurisdiction: 'General', edition: '', area: 'General', component: 'General',
      keywords: [], aliases: [], source: '', sourceUrl: '', disclaimer: '', ...r,
      updatedAt: r.updatedAt || new Date().toISOString()
    }));
    await tx(STORE, 'readwrite', store => {
      if (options.replace) store.clear();
      cleaned.forEach(record => store.put(record));
    });
    await tx(META, 'readwrite', store => store.put({ key: 'dataset', version: options.version || state.version, updatedAt: new Date().toISOString() }));
    const all = await tx(STORE, 'readonly', store => store.getAll());
    rebuildIndex(all);
    return { count: cleaned.length, total: all.length };
  }

  async function init(options = {}) {
    state.db = await openDatabase();
    const existing = await tx(STORE, 'readonly', store => store.getAll());
    if ((!existing || !existing.length) && Array.isArray(options.seedRecords)) {
      await seed(options.seedRecords, { replace: true, version: options.version || state.version });
    } else {
      rebuildIndex(existing || []);
    }
    return status();
  }

  function search(query, options = {}) {
    if (!state.ready) throw new Error('WatsonOfflineIndex.init() must complete before search');
    const context = options.context || {};
    const limit = Math.max(1, Math.min(Number(options.limit) || 8, 25));
    const tokens = tokenize(query);
    const cacheKey = JSON.stringify([tokens, context, limit]);
    if (state.cache.has(cacheKey)) return state.cache.get(cacheKey);

    const candidates = new Set();
    tokens.forEach(token => {
      const exact = state.inverted.get(token) || [];
      exact.forEach(i => candidates.add(i));
      if (!exact.length && token.length >= 4) {
        for (const [indexedToken, ids] of state.inverted) {
          if (indexedToken.startsWith(token) || token.startsWith(indexedToken)) ids.forEach(i => candidates.add(i));
        }
      }
    });
    if (!candidates.size && (context.area || context.component)) {
      state.records.forEach((_, i) => candidates.add(i));
    }

    const results = [...candidates]
      .map(i => ({ record: state.records[i], score: scoreRecord(state.records[i], tokens, context) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score || a.record.title.localeCompare(b.record.title))
      .slice(0, limit)
      .map(({ record, score }) => ({ ...record, score }));

    state.cache.set(cacheKey, results);
    if (state.cache.size > CACHE_LIMIT) state.cache.delete(state.cache.keys().next().value);
    return results;
  }

  function answer(query, options = {}) {
    const results = search(query, options);
    if (!results.length) return {
      offline: true,
      found: false,
      text: 'I could not find a matching installed offline reference. Record the observed condition and verify the applicable requirement before reporting a code violation.',
      results: []
    };
    const best = results[0];
    const parts = [best.summary, best.guidance, best.recommendation].filter(Boolean);
    return {
      offline: true,
      found: true,
      text: parts.join(' '),
      title: best.issueTitle || best.title,
      issueDescription: best.issueDescription || best.guidance || best.summary,
      recommendation: best.recommendation || '',
      reference: [best.edition, best.section].filter(Boolean).join(' '),
      jurisdiction: best.jurisdiction,
      disclaimer: best.disclaimer,
      results
    };
  }

  async function exportData() {
    const records = await tx(STORE, 'readonly', store => store.getAll());
    const meta = await tx(META, 'readonly', store => store.getAll());
    return { format: 'inspectai-watson-knowledge', exportedAt: new Date().toISOString(), records, meta };
  }

  async function importData(payload, options = {}) {
    if (!payload || payload.format !== 'inspectai-watson-knowledge' || !Array.isArray(payload.records)) {
      throw new Error('Invalid Watson knowledge export');
    }
    return seed(payload.records, { replace: Boolean(options.replace), version: payload.version || state.version });
  }

  async function clear() {
    await tx(STORE, 'readwrite', store => store.clear());
    rebuildIndex([]);
  }

  function status() {
    return { ready: state.ready, offline: true, database: DB_NAME, version: state.version, records: state.records.length };
  }

  global.WatsonOfflineIndex = { init, seed, search, answer, exportData, importData, clear, status };
})(window);
