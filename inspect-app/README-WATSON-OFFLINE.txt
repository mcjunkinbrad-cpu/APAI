Watson Offline Knowledge Index v1.0

Files:
- watson-offline-index.js: IndexedDB storage, in-memory inverted index, local search, export/import.
- watson-knowledge-seed.js: Idaho 2018 IRC chapter-level starter records and inspection guidance.
- watson-offline-integration.js: initializes the database and exposes askWatsonOffline(question, context).
- watson-offline-test.html: standalone offline test page.

InspectAI integration order:
1. Copy the three JavaScript files beside index.html.
2. Load them in this order before the closing body tag:
   watson-offline-index.js
   watson-knowledge-seed.js
   watson-offline-integration.js
3. Add all three files to the service-worker precache list.
4. In Watson's submit handler, call askWatsonOffline(question, currentAreaContext) first.
5. Use the network AI only when local results are insufficient and a connection is available.

Important:
- This starter dataset contains chapter-level references and original plain-language inspection guidance.
- It does not copy the copyrighted IRC text.
- It does not declare code violations.
- Exact section-level records should be added only after authoritative verification.
- The current InspectAI application source ZIP was not available in this chat, so this is a drop-in module package rather than a merged full-app build.
