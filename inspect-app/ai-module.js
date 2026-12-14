/* InspectAI v19.1 - Watson local-first offline knowledge + optional live intelligence */
(() => {
  'use strict';

  const DEFAULT_SERVICE = 'https://apai-ffsx.onrender.com';
  const SERVICE_KEY = 'apai_ai_service_url';
  const CALLSIGN_KEY = 'apai_agent_callsign';
  const WAKE_KEY = 'apai_agent_wake_enabled';
  const VOICE_KEY = 'apai_agent_voice_enabled';
  const originalFetch = window.fetch.bind(window);

  const state = {
    serviceUrl: normalize(localStorage.getItem(SERVICE_KEY) || DEFAULT_SERVICE),
    connected: false,
    connecting: false,
    lastError: '',
    launcher: null,
    panel: null,
    recognition: null,
    callSign: localStorage.getItem(CALLSIGN_KEY) || 'Watson'
  };

  function normalize(value) {
    return String(value || '').trim().replace(/\/+$/, '');
  }

  function apiUrl(path) {
    return `${state.serviceUrl}${path.startsWith('/') ? path : '/' + path}`;
  }

  // Route every existing relative /api/* request in APAI Inspect to the secure Render service.
  window.fetch = function(input, init) {
    try {
      if (typeof input === 'string' && input.startsWith('/api/')) {
        return originalFetch(apiUrl(input), init);
      }
      if (input instanceof Request) {
        const u = new URL(input.url, location.href);
        if (u.origin === location.origin && u.pathname.startsWith('/api/')) {
          return originalFetch(new Request(apiUrl(u.pathname + u.search), input), init);
        }
      }
    } catch (_) {}
    return originalFetch(input, init);
  };

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function getCallSign() {
    const fromDb = window.db?.settings?.agentCallSign;
    state.callSign = String(fromDb || localStorage.getItem(CALLSIGN_KEY) || state.callSign || 'Watson').trim() || 'Watson';
    return state.callSign;
  }

  function currentContext() {
    let job = null, room = null;
    try { job = typeof window.cur === 'function' ? window.cur() : null; } catch (_) {}
    try { room = job?.rooms?.find(r => r.id === window.activeRoom) || null; } catch (_) {}
    const readinessItems = (() => {
      try { return job && typeof window.readiness === 'function' ? window.readiness(job) : []; } catch (_) { return []; }
    })();
    return {
      app: 'APAI Inspect',
      page: document.querySelector('.panel.on')?.id || 'unknown',
      project: job ? {
        id: job.id, address: job.address, client: job.client, type: job.type, date: job.date,
        status: job.status, areaCount: job.rooms?.length || 0, findingCount: job.findings?.length || 0,
        mediaCount: job.media?.length || 0,
        findings: (job.findings || []).slice(-30).map(f => ({room:f.room, component:f.component, level:f.level, title:f.title, location:f.location, narrative:f.narrative, recommendation:f.recommendation})),
        readiness: readinessItems.slice(0, 80)
      } : null,
      currentArea: room ? {id:room.id, name:room.name, type:room.type, notes:room.notes, items:room.items} : null
    };
  }

  async function healthCheck({silent=false} = {}) {
    if (state.connecting) return state.connected;
    state.connecting = true;
    setStatus('Connecting…', 'connecting');
    try {
      const res = await originalFetch(apiUrl('/health'), {method:'GET', cache:'no-store'});
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.connected = true;
      state.lastError = '';
      setStatus('Full Intelligence connected', 'connected');
      refreshLauncher();
      return true;
    } catch (err) {
      state.connected = false;
      state.lastError = err?.message || 'Connection failed';
      setStatus('Local mode ready', 'offline');
      refreshLauncher();
      if (!silent) addMessage(`${getCallSign()} could not reach APAI Intelligence. Inspection work remains available locally.`, 'agent');
      return false;
    } finally {
      state.connecting = false;
    }
  }

  function localAnswer(text) {
    const q = String(text || '').toLowerCase();
    const ctx = currentContext();
    const job = ctx.project;
    if (/what.*missing|incomplete|left to do|not complete/.test(q)) {
      if (!job) return 'Open an inspection first and I can review what is incomplete.';
      const items = job.readiness || [];
      return items.length ? `I found ${items.length} item${items.length === 1 ? '' : 's'} needing attention. ${items.slice(0,6).join(' • ')}${items.length > 6 ? ' • Open Nothing Gets Missed for the rest.' : ''}` : 'I do not see any current readiness issues in this inspection.';
    }
    if (/summar/.test(q) && job) return `${job.address || 'Current inspection'} has ${job.areaCount} area${job.areaCount===1?'':'s'}, ${job.findingCount} finding${job.findingCount===1?'':'s'}, and ${job.mediaCount} media item${job.mediaCount===1?'':'s'}.`;
    if (/why.*complete|can.?t.*complete/.test(q) && ctx.currentArea) {
      const list = (job?.readiness || []).filter(x => String(x).startsWith(ctx.currentArea.name + ':'));
      return list.length ? list.slice(0,8).join(' • ') : 'I do not see a recorded readiness reason for this area. Review its checklist statuses and linked required issues.';
    }
    if (/open.*setting|go.*setting/.test(q)) { try { window.go?.('settings'); } catch (_) {} return 'Opening Settings.'; }
    if (/open.*report|report preview/.test(q)) { try { window.previewReport?.(); } catch (_) {} return 'Opening the report preview.'; }
    if (/add.*bedroom/.test(q)) return 'I can help add a bedroom once Full Intelligence is connected. You can also use + I Just Walked Into… and choose Bedroom.';
    return 'I am in Local Mode. I can review completion/readiness, summarize the current inspection, and help with basic app navigation. Reconnect Full Intelligence for deeper questions, photo analysis, and assisted field actions.';
  }

  function offlineKnowledgeAnswer(message) {
    try {
      if (typeof window.askWatsonOffline !== 'function') return null;
      const ctx = currentContext();
      const result = window.askWatsonOffline(message, {
        area: ctx.currentArea?.name || '',
        areaType: ctx.currentArea?.type || '',
        component: ctx.currentArea?.items ? Object.keys(ctx.currentArea.items)[0]?.split('|')[0] || '' : ''
      });
      if (!result?.found) return null;
      const reference = result.reference ? ` Reference: ${result.reference}.` : '';
      const jurisdiction = result.jurisdiction ? ` Jurisdiction profile: ${result.jurisdiction}.` : '';
      const disclaimer = result.disclaimer ? ` ${result.disclaimer}` : '';
      return {text:`${result.text}${reference}${jurisdiction}${disclaimer}`,title:result.title||result.results?.[0]?.title||'Inspection observation',description:result.issueDescription||result.results?.[0]?.issueDescription||result.results?.[0]?.guidance||result.text,recommendation:result.recommendation||result.results?.[0]?.recommendation||'Recommend evaluation and correction by a qualified professional as appropriate.',reference:result.reference||'',record:result.results?.[0]||null};
    } catch (err) {
      console.warn('Watson offline knowledge lookup failed:', err);
      return null;
    }
  }

  // Watson Level 3: opt-in humor only. Technical/safety responses are unaffected.
  const WATSON_JOKES = ["My wife told me I never listen to her. At least I think that's what she said.", "Common sense is like deodorant. The people who need it most never use it.", "My wife asked if I thought she looked fat. I said, \"Do you think I'm stupid?\" Apparently, that was also the wrong answer.", "My bank account is like an onion. Every time I open it, I cry.", "I got fired from the calendar factory. All I did was take a day off.", "My wife said, \"You have two choices. You can agree with me, or you can be wrong.\" Honestly, it's nice having options.", "I asked my financial advisor when I could retire. He said, \"Have you considered dying at work?\"", "My doctor told me to watch my drinking. So now I do it in front of a mirror.", "People say honesty is the best policy. Clearly, they've never answered \"Does this make me look fat?\"", "I give 100% at work. Monday 10%, Tuesday 15%, Wednesday 20%, Thursday 25%, Friday 30%.", "Never argue with an idiot. They'll drag you down to their level and beat you with experience.", "I bought a treadmill. Now I have a $900 clothes hanger that judges me.", "Being an adult is basically saying, \"After this week, things should calm down,\" until you die.", "I have the patience of a saint. Unfortunately, it's a saint who's been stuck in traffic for three hours.", "My therapist told me to embrace my inner child. So I bought a dirt bike, ignored my responsibilities, and now apparently I need a different therapist."];
  const JOKE_MEMORY_KEY = 'inspectai_watson_joke_deck_v1';
  function nextWatsonJoke() {
    let deck = [];
    try { const saved = JSON.parse(localStorage.getItem(JOKE_MEMORY_KEY) || '[]');
      if (Array.isArray(saved) && saved.every(n => Number.isInteger(n) && n >= 0 && n < WATSON_JOKES.length) && new Set(saved).size === saved.length) deck = saved;
    } catch (_) {}
    if (!deck.length) {
      const last = Number(localStorage.getItem(JOKE_MEMORY_KEY + '_last'));
      deck = Array.from({length: WATSON_JOKES.length}, (_,i) => i);
      for (let i=deck.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [deck[i],deck[j]]=[deck[j],deck[i]]; }
      if (deck.length>1 && deck[0]===last) [deck[0],deck[1]]=[deck[1],deck[0]];
    }
    const index=deck.shift();
    try { localStorage.setItem(JOKE_MEMORY_KEY,JSON.stringify(deck)); localStorage.setItem(JOKE_MEMORY_KEY+'_last',String(index)); } catch (_) {}
    return WATSON_JOKES[index];
  }
  function isJokeRequest(message) {
    return /\b(tell (me|us) (a|another|some) joke|another joke|make me laugh|got (any|a) jokes|joke please|watson.*joke|say something funny)\b/i.test(message);
  }

  async function askAgent(text) {
    const message = String(text || '').trim();
    if (!message) return;
    addMessage(message, 'user');
    const input = document.getElementById('apai-agent-input'); if (input) input.value = '';
    if (isJokeRequest(message)) { addMessage(nextWatsonJoke(), 'agent'); return; }
    // Inspector-approved examples are advisory and never override technical references.
    if (window.WatsonLearning) {
      try {
        const matches = await window.WatsonLearning.similar(message, 3);
        if (matches.length) {
          addMessage('Related inspector-approved examples (not code or manufacturer authority):\n'+matches.map(x=>'• '+x.correctedText).join('\n'), 'agent');
        }
      } catch(e) { console.warn('Watson learning lookup unavailable',e); }
    }
    // Installed knowledge answers immediately without waiting for the internet.
    const offlineKnowledge = offlineKnowledgeAnswer(message);
    if (offlineKnowledge) { addActionableMessage(offlineKnowledge); setStatus('Offline knowledge ready', 'offline'); return; }
    if (!state.connected) await healthCheck({silent:true});
    if (!state.connected) { addMessage(localAnswer(message), 'agent'); return; }
    setStatus(`${getCallSign()} is thinking…`, 'connecting');
    try {
      const res = await originalFetch(apiUrl('/api/agent'), {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({message, callSign:getCallSign(), context:currentContext()})
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      const answer = data.answer || data.message || data.text || data.output_text || data.response || 'I received the request, but the service returned no readable answer.';
      addMessage(answer, 'agent');
      setStatus('Full Intelligence connected', 'connected');
    } catch (err) {
      state.connected = false;
      setStatus('Local mode ready', 'offline');
      addMessage(`The live intelligence service did not answer. ${localAnswer(message)}`, 'agent');
    }
  }

  function activeIssueField(id){return document.getElementById(id)}
  function writeIssueField(id,text,mode='replace'){const field=activeIssueField(id);if(!field)return false;const value=String(text||'').trim();field.value=mode==='append'&&field.value.trim()?`${field.value.trim()} ${value}`:value;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();return true}
  function openIssueDraft(data,target='description'){const ctx=currentContext(),room=ctx.currentArea;if(!room||typeof window.showFindingFormV10!=='function')return false;const component=data.record?.component||room.type||'General';window.showFindingFormV10({roomId:room.id,component,baseComponent:component,item:'',title:data.description||data.title||'Inspection observation',narrative:'',level:'Repair',custom:false,itemKey:''});setTimeout(()=>{writeIssueField('ftitle',data.description||data.title);writeIssueField('frecommend',data.recommendation);(target==='recommendation'?activeIssueField('frecommend'):activeIssueField('ftitle'))?.focus()},30);return true}
  function insertWatsonText(data,target,mode='replace'){const id=target==='recommendation'?'frecommend':'ftitle',text=target==='recommendation'?data.recommendation:data.description;if(!writeIssueField(id,text,mode)&&!openIssueDraft(data,target))addMessage('Open an inspection area and create or edit an issue, then try Insert again.','agent')}
  async function copyWatsonText(text){try{await navigator.clipboard.writeText(String(text||''));addMessage('Copied to the clipboard.','agent')}catch(_){const ta=document.createElement('textarea');ta.value=String(text||'');document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();addMessage('Copied to the clipboard.','agent')}}
  function addActionableMessage(data){const log=document.getElementById('apai-agent-log');if(!log)return;const row=document.createElement('div');row.className='apai-agent-msg agent apai-agent-actionable';const name=document.createElement('b');name.textContent=getCallSign();const answer=document.createElement('div');answer.textContent=data.text;const draft=document.createElement('div');draft.className='apai-agent-draft';draft.innerHTML=`<strong>Issue description</strong><p>${esc(data.description)}</p><strong>Recommendation</strong><p>${esc(data.recommendation)}</p>`;const actions=document.createElement('div');actions.className='apai-agent-actions';[['Save Approved Correction',async()=>{const corrected=prompt('Enter your corrected inspection wording. This will be saved only if you approve it:',data.description||data.text||'');if(corrected===null||!corrected.trim())return;if(!confirm('Save this as an inspector-approved example for future Watson suggestions?'))return;try{await window.WatsonLearning.saveCorrection({inspectorApproved:true,condition:data.text||data.description||'',originalText:data.description||'',correctedText:corrected,component:currentContext()?.component||'',area:currentContext()?.room||''});addMessage('Approved correction saved to Watson offline memory.','agent')}catch(e){addMessage('Could not save correction: '+e.message,'agent')}}],['Insert Description',()=>insertWatsonText(data,'description')],['Append Description',()=>insertWatsonText(data,'description','append')],['Insert Recommendation',()=>insertWatsonText(data,'recommendation')],['Copy Description',()=>copyWatsonText(data.description)],['Copy All',()=>copyWatsonText(`${data.description}\n\nRecommendation: ${data.recommendation}`)]].forEach(([label,fn])=>{const b=document.createElement('button');b.type='button';b.className='apai-agent-mini';b.textContent=label;b.onclick=fn;actions.appendChild(b)});row.append(name,answer,draft,actions);log.appendChild(row);log.scrollTop=log.scrollHeight}
  function setStatus(text, mode) {
    document.querySelectorAll('[data-apai-agent-status]').forEach(el => {
      el.textContent = text;
      el.dataset.mode = mode || '';
    });
    const settingsStatus = document.getElementById('apai-ai-connection-status');
    if (settingsStatus) settingsStatus.textContent = text;
  }

  function addMessage(text, who='agent') {
    const log = document.getElementById('apai-agent-log');
    if (!log) return;
    const row = document.createElement('div');
    row.className = `apai-agent-msg ${who}`;
    row.innerHTML = who === 'agent' ? `<b>${esc(getCallSign())}</b><div>${esc(text)}</div>` : `<b>You</b><div>${esc(text)}</div>`;
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  function ensureStyles() {
    if (document.getElementById('apai-agent-live-style')) return;
    const style = document.createElement('style');
    style.id = 'apai-agent-live-style';
    style.textContent = `
      #apaiAgentLauncher{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom));z-index:2147483000;border:1px solid #6ad4ff;color:#fff;background:linear-gradient(145deg,#1aa8f2,#0b4778);border-radius:999px;padding:12px 17px;min-height:50px;font-weight:900;box-shadow:inset 1px 1px 0 #ffffff55,0 0 24px #21a5ff77,0 10px 26px #000a;cursor:pointer;touch-action:manipulation}
      #apaiAgentLauncher.connected{border-color:#6ff2bd;box-shadow:inset 1px 1px 0 #ffffff55,0 0 22px #34d39966,0 10px 26px #000a}
      #apaiAgentPanel{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(78px + env(safe-area-inset-bottom));width:min(420px,calc(100vw - 24px));max-height:min(72vh,640px);z-index:2147483001;display:none;flex-direction:column;overflow:hidden;border:1px solid #54c8ff55;border-radius:22px;background:linear-gradient(180deg,#101b29,#070c13);color:#eef7ff;box-shadow:0 24px 70px #000d,0 0 30px #149cff22}
      #apaiAgentPanel.open{display:flex}.apai-agent-head{display:flex;gap:9px;align-items:center;padding:13px 14px;border-bottom:1px solid #ffffff12}.apai-agent-head .grow{flex:1}.apai-agent-status{font-size:11px;color:#8fc8e8}.apai-agent-status[data-mode="connected"]{color:#78efbc}.apai-agent-log{padding:12px;overflow:auto;min-height:150px;max-height:360px}.apai-agent-msg{margin:8px 0;padding:9px 11px;border-radius:14px;background:#142436}.apai-agent-msg.user{margin-left:36px;background:#123c5a}.apai-agent-msg.agent{margin-right:24px}.apai-agent-msg b{font-size:11px;color:#64ceff}.apai-agent-msg div{margin-top:3px;line-height:1.35}.apai-agent-compose{padding:10px;border-top:1px solid #ffffff12;display:grid;grid-template-columns:auto 1fr auto;gap:7px}.apai-agent-compose input{min-width:0;background:#09121d;color:#fff;border:1px solid #35516c;border-radius:13px;padding:10px}.apai-agent-mini{border:1px solid #31526f;border-radius:12px;background:#132438;color:#dff5ff;padding:8px 10px;font-weight:800}.apai-agent-draft{margin-top:9px;padding:9px;border:1px solid #35516c;border-radius:12px;background:#09121d}.apai-agent-draft strong{display:block;color:#78d5ff;font-size:12px}.apai-agent-draft p{margin:4px 0 9px;white-space:pre-wrap}.apai-agent-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.apai-agent-actions .apai-agent-mini{flex:1 1 145px}.apai-agent-setup{padding:8px 12px 12px;display:flex;gap:7px}.apai-agent-setup button{flex:1}.apai-live-settings{margin-top:12px;border:1px solid #3a566f;border-radius:16px;padding:12px;background:#0d1723}.apai-live-settings input{width:100%;padding:10px;border-radius:12px;border:1px solid #35516c;background:#09121d;color:#fff;margin:5px 0 9px}
      @media(max-width:600px){#apaiAgentPanel{left:8px;right:8px;width:auto;bottom:calc(76px + env(safe-area-inset-bottom));max-height:70vh}#apaiAgentLauncher{right:12px;bottom:calc(14px + env(safe-area-inset-bottom))}}
    `;
    document.head.appendChild(style);
  }

  function ensurePanel() {
    ensureStyles();
    let panel = document.getElementById('apaiAgentPanel');
    if (!panel) {
      panel = document.createElement('section'); panel.id = 'apaiAgentPanel';
      panel.innerHTML = `
        <div class="apai-agent-head"><div class="grow"><b id="apai-agent-name">${esc(getCallSign())}</b><div class="apai-agent-status" data-apai-agent-status>Checking intelligence…</div></div><button class="apai-agent-mini" id="apai-agent-close">Close</button></div>
        <div class="apai-agent-log" id="apai-agent-log"><div class="apai-agent-msg agent"><b>${esc(getCallSign())}</b><div>Ready to help with this inspection.</div></div></div>
        <div class="apai-agent-compose"><button class="apai-agent-mini" id="apai-agent-talk">Talk</button><input id="apai-agent-input" placeholder="Ask ${esc(getCallSign())}…" autocomplete="off"><button class="apai-agent-mini" id="apai-agent-send">Send</button></div>
        <div class="apai-agent-setup"><button class="apai-agent-mini" id="apai-agent-reconnect">Reconnect Intelligence</button><button class="apai-agent-mini" id="apai-agent-settings">Settings</button></div>`;
      document.body.appendChild(panel);
      panel.querySelector('#apai-agent-close').onclick = () => panel.classList.remove('open');
      panel.querySelector('#apai-agent-send').onclick = () => askAgent(panel.querySelector('#apai-agent-input').value);
      panel.querySelector('#apai-agent-input').addEventListener('keydown', e => { if (e.key === 'Enter') askAgent(e.target.value); });
      panel.querySelector('#apai-agent-reconnect').onclick = async () => { const ok = await healthCheck(); addMessage(ok ? 'Full APAI Intelligence is connected.' : 'I could not reach the configured intelligence service.', 'agent'); };
      panel.querySelector('#apai-agent-settings').onclick = () => { try { window.go?.('settings'); } catch (_) {} panel.classList.remove('open'); };
      panel.querySelector('#apai-agent-talk').onclick = startTalk;
    }
    state.panel = panel;
    return panel;
  }

  function openPanel() {
    const panel = ensurePanel();
    document.getElementById('apai-agent-name').textContent = getCallSign();
    document.getElementById('apai-agent-input').placeholder = `Ask ${getCallSign()}…`;
    panel.classList.add('open');
    setTimeout(() => document.getElementById('apai-agent-input')?.focus(), 60);
    healthCheck({silent:true});
  }

  function ensureLauncher() {
    ensureStyles();
    let launcher = document.getElementById('apaiAgentLauncher');
    if (!launcher) {
      launcher = document.createElement('button');
      launcher.id = 'apaiAgentLauncher';
      launcher.type = 'button';
      document.body.appendChild(launcher);
    }
    launcher.textContent = `Ask ${getCallSign()}`;
    launcher.classList.toggle('connected', state.connected);
    launcher.onclick = openPanel;
    launcher.ontouchend = e => { e.preventDefault(); openPanel(); };
    launcher.setAttribute('aria-label', `Ask ${getCallSign()}`);
    state.launcher = launcher;
    return launcher;
  }

  function refreshLauncher() { if (state.launcher) { state.launcher.textContent = `Ask ${getCallSign()}`; state.launcher.classList.toggle('connected', state.connected); } }

  function startTalk() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { addMessage('Voice recognition is not available in this browser. Use the keyboard microphone or type your question.', 'agent'); return; }
    try { state.recognition?.abort(); } catch (_) {}
    const rec = new SR(); state.recognition = rec; rec.lang = 'en-US'; rec.interimResults = false; rec.continuous = false;
    const btn = document.getElementById('apai-agent-talk'); if (btn) btn.textContent = 'Listening…';
    rec.onresult = e => { const text = e.results?.[0]?.[0]?.transcript || ''; document.getElementById('apai-agent-input').value = text; askAgent(text); };
    rec.onerror = e => { if (!['aborted','no-speech'].includes(e.error)) addMessage(`Microphone issue: ${e.error}. You can type your request instead.`, 'agent'); };
    rec.onend = () => { if (btn) btn.textContent = 'Talk'; if (state.recognition === rec) state.recognition = null; };
    try { rec.start(); } catch (_) { if (btn) btn.textContent = 'Talk'; }
  }

  function injectSettings() {
    const settings = document.getElementById('settings'); if (!settings || document.getElementById('apai-live-settings')) return;
    const box = document.createElement('div'); box.id = 'apai-live-settings'; box.className = 'apai-live-settings';
    box.innerHTML = `<h2>APAI Intelligence</h2><div class="card"><div class="field"><label>Agent call sign</label><input id="apai-agent-callsign" value="${esc(getCallSign())}"></div><div class="field"><label>AI Service URL</label><input id="apai-ai-service-url" value="${esc(state.serviceUrl)}"></div><div id="apai-ai-connection-status" class="small muted">Checking connection…</div><div class="row" style="margin-top:9px"><button class="btn soft" id="apai-save-ai-settings">Save</button><button class="btn" id="apai-test-ai-connection">Test AI Connection</button><button class="btn dark" id="apai-grant-mic">Grant Microphone Access</button></div></div>`;
    settings.appendChild(box);
    box.querySelector('#apai-save-ai-settings').onclick = () => {
      state.serviceUrl = normalize(box.querySelector('#apai-ai-service-url').value || DEFAULT_SERVICE); localStorage.setItem(SERVICE_KEY, state.serviceUrl);
      state.callSign = box.querySelector('#apai-agent-callsign').value.trim() || 'Watson'; localStorage.setItem(CALLSIGN_KEY, state.callSign);
      if (window.db?.settings) { window.db.settings.agentCallSign = state.callSign; try { window.save?.(); } catch (_) {} }
      refreshLauncher(); ensurePanel(); document.getElementById('apai-agent-name').textContent = getCallSign(); healthCheck();
    };
    box.querySelector('#apai-test-ai-connection').onclick = () => healthCheck();
    box.querySelector('#apai-grant-mic').onclick = async () => {
      try { const stream = await navigator.mediaDevices.getUserMedia({audio:true}); stream.getTracks().forEach(t => t.stop()); addMessage('Microphone access is granted.', 'agent'); alert('Microphone access granted.'); }
      catch (e) { alert('Microphone access was not granted. Check Safari/browser site permissions for this website.'); }
    };
  }

  // Public compatibility API used by existing APAI Inspect code.
  window.InspectAI = Object.assign(window.InspectAI || {}, {
    serviceUrl: () => state.serviceUrl,
    setServiceUrl(value) { state.serviceUrl = normalize(value || DEFAULT_SERVICE); localStorage.setItem(SERVICE_KEY, state.serviceUrl); return healthCheck(); },
    healthCheck,
    reconnectIntelligence: () => healthCheck(),
    openAgent: openPanel,
    ask: askAgent,
    retryQueue() { try { window.queueAllPendingAI?.(); } catch (_) {} }
  });

  function boot() {
    ensureLauncher(); ensurePanel(); injectSettings(); healthCheck({silent:true});
    // Recreate app-shell controls if a legacy renderer removes them.
    const observer = new MutationObserver(() => { if (!document.getElementById('apaiAgentLauncher')) ensureLauncher(); if (!document.getElementById('apaiAgentPanel')) ensurePanel(); injectSettings(); });
    observer.observe(document.documentElement, {childList:true, subtree:true});
    window.addEventListener('online', () => healthCheck({silent:true}));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true}); else boot();
})();
