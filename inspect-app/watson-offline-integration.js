/* Load after watson-offline-index.js and watson-knowledge-seed.js */
(async function () {
  'use strict';
  const status = await window.WatsonOfflineIndex.init({
    seedRecords: window.WATSON_KNOWLEDGE_SEED,
    version: '2026.12-idaho-2018-starter'
  });
  window.dispatchEvent(new CustomEvent('watson-offline-ready', { detail: status }));

  // Fast local-first entry point for the existing Watson UI.
  window.askWatsonOffline = function (question, context) {
    const started = performance.now();
    const result = window.WatsonOfflineIndex.answer(question, {
      limit: 6,
      context: Object.assign({ jurisdiction: 'Idaho', edition: '2018 IRC amended' }, context || {})
    });
    result.elapsedMs = Math.round((performance.now() - started) * 10) / 10;
    return result;
  };
})();
