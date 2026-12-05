(() => {
  'use strict';

  const HANDOFF_KEY = 'apai_field_handoffs_v1';
  const DELETED_KEY = 'apai_deleted_office_jobs_v1';
  const SUPABASE_URL = 'https://vldwvrwyhltfawmmzgfx.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_bhmmYzNxdhEXk8AbFmIwsQ_H5Y_hQoF';

  const esc2 = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot',"'":'&#39;'}[m]));
  const readJSON = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || '') ?? fallback; } catch { return fallback; } };
  const local = () => { const rows=readJSON(HANDOFF_KEY, []); return Array.isArray(rows)?rows:[]; };
  const deleted = () => { const value=readJSON(DELETED_KEY, {}); return value&&typeof value==='object'&&!Array.isArray(value)?value:{}; };
  const cleanId = value => String(value ?? '').trim();
  function archiveOfficeJob(id, snapshot=null){const key=cleanId(id);if(!key)return false;const map=deleted();map[key]={officeJobId:key,deletedAt:new Date().toISOString(),snapshot:snapshot?normalize(snapshot):(map[key]?.snapshot||null)};localStorage.setItem(DELETED_KEY,JSON.stringify(map));localStorage.setItem(HANDOFF_KEY,JSON.stringify(local().filter(x=>cleanId(x.office_job_id||x.officeJobId||x.id)!==key)));return true;}
  function restoreOfficeJob(id){const key=cleanId(id),map=deleted();if(!map[key])return false;delete map[key];localStorage.setItem(DELETED_KEY,JSON.stringify(map));return true;}
  function isDeleted(id){return !!deleted()[cleanId(id)];}

  function tokenFromStoredSession(value) {
    if (!value) return '';
    try {
      const parsed = JSON.parse(value);
      if (parsed?.access_token) return parsed.access_token;
      if (parsed?.currentSession?.access_token) return parsed.currentSession.access_token;
      if (Array.isArray(parsed) && parsed[0]?.access_token) return parsed[0].access_token;
    } catch {}
    return '';
  }

  function getAuthToken() {
    // Same-tab legacy path.
    const directSession = sessionStorage.getItem('apai_supabase_token');
    if (directSession) return directSession;

    // Cross-tab path. localStorage is shared by Back Office and /inspect-app/ on the same origin.
    const directLocal = localStorage.getItem('apai_supabase_token');
    if (directLocal) return directLocal;

    // Supabase-js normally persists its auth session under an sb-*-auth-token key.
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || '';
      if (/^sb-.*-auth-token$/i.test(key)) {
        const token = tokenFromStoredSession(localStorage.getItem(key));
        if (token) return token;
      }
    }
    return '';
  }

  async function cloud() {
    const token = getAuthToken();
    if (!token) {
      console.warn('APAI Office Sync: no shared Supabase staff session is available. Open/sign in to Back Office first.');
      return [];
    }
    try {
      const url = `${SUPABASE_URL}/rest/v1/apai_jobs?select=*&status=in.(Inspection%20Created,Ready%20for%20Inspection,Scheduled,Inspection)&order=updated_at.desc`;
      const r = await fetch(url, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + token
        }
      });
      if (!r.ok) {
        const detail = await r.text().catch(() => '');
        console.error('APAI Office Sync cloud load failed:', r.status, detail);
        return [];
      }
      return await r.json();
    } catch (err) {
      console.error('APAI Office Sync cloud load failed:', err);
      return [];
    }
  }

  function normalize(x) {
    const p = x.property_data || {};
    return {
      officeJobId: x.office_job_id || x.officeJobId,
      customer: x.customer_name || x.customer,
      address: x.property_address || x.address,
      service: x.service,
      date: x.scheduled_date || x.date,
      phone: x.phone,
      email: x.email,
      notes: x.office_notes || x.notes,
      customerConcerns: x.customer_concerns || x.customerConcerns,
      bedrooms: p.bedrooms || x.bedrooms,
      bathrooms: p.bathrooms || x.bathrooms,
      stories: p.stories || x.stories,
      sqft: p.sqft || x.sqft,
      yearBuilt: p.yearBuilt || x.yearBuilt,
      occupancy: p.occupancy || x.occupancy,
      utilities: p.utilities || x.utilities,
      agent: p.agent || x.agent,
      status: x.status || 'Ready for Inspection'
    };
  }

  function exists(id) {
    return Array.isArray(window.db?.jobs) && db.jobs.some(j => j.officeJobId === id);
  }

  function importJob(h) {
    if (exists(h.officeJobId)) {
      const j = db.jobs.find(x => x.officeJobId === h.officeJobId);
      active = j.id;
      localStorage.setItem('apaActiveV6', active);
      if (typeof go === 'function') go('inspect');
      return;
    }

    const j = {
      id: crypto.randomUUID(),
      officeJobId: h.officeJobId,
      address: h.address || 'Untitled Property',
      client: h.customer || '',
      clientPhone: h.phone || '',
      clientEmail: h.email || '',
      type: h.service || 'Buyer Home Inspection',
      date: h.date || new Date().toISOString().slice(0,10),
      status: 'In Progress',
      rooms: [], findings: [], media: [], gps: '',
      created: new Date().toISOString(),
      stories: Number(h.stories) || 1,
      bedrooms: Number(h.bedrooms) || 0,
      bathrooms: Number(h.bathrooms) || 0,
      sqft: h.sqft || '', yearBuilt: h.yearBuilt || '',
      occupancy: h.occupancy || '', utilities: h.utilities || '', agent: h.agent || '',
      projectNotes: h.notes || '', customerConcerns: h.customerConcerns || '',
      source: 'Back Office',
      expected: {garage:false,attic:false,crawlspace:false,basement:false}
    };

    db.jobs.unshift(j);
    active = j.id;
    activeRoom = '';
    localStorage.setItem('apaActiveV6', active);
    if (typeof save === 'function') save();
    if (typeof go === 'function') go('inspect');
    setTimeout(() => { if (typeof addNextArea === 'function') addNextArea(); }, 120);
    updateCloudStatus(h.officeJobId, 'Inspection');
  }

  async function updateCloudStatus(id, status) {
    const token = getAuthToken();
    if (!token) return;
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/apai_jobs?office_job_id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + token,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({status, updated_at: new Date().toISOString()})
      });
      if (!r.ok) console.error('APAI Office Sync status update failed:', r.status, await r.text().catch(() => ''));
    } catch (err) {
      console.error('APAI Office Sync status update failed:', err);
    }
  }

  async function openOfficeJobs() {
    const cloudRows = (await cloud()).map(normalize);
    const merged = [...local().map(normalize), ...cloudRows];
    const uniq = [...new Map(merged.filter(x=>x.officeJobId).map(x => [cleanId(x.officeJobId), x])).values()];
    const visible = uniq.filter(x=>!isDeleted(x.officeJobId));
    const archived = Object.values(deleted()).sort((a,b)=>String(b.deletedAt||'').localeCompare(String(a.deletedAt||'')));
    const cards = visible.map(h => `<div class="card project"><div class="row"><div class="grow"><h3>${esc2(h.address || 'Address not entered')}</h3><div class="muted">${esc2(h.customer || 'No customer')} · ${esc2(h.service || 'Inspection')} · ${esc2(h.date || 'Date pending')}</div>${h.customerConcerns ? `<div class="notice"><b>Customer concerns:</b> ${esc2(h.customerConcerns)}</div>` : ''}</div><div class="projectCardActions"><button class="btn gold" data-office-job="${esc2(h.officeJobId)}">${exists(h.officeJobId) ? 'Open' : 'Start Inspection'}</button><button class="btn danger" data-office-delete="${esc2(h.officeJobId)}">Delete</button></div></div></div>`).join('');
    const archiveCards = archived.map(a=>{const h=a.snapshot||{};return `<div class="card project"><div class="row"><div class="grow"><h3>${esc2(h.address||'Deleted office job')}</h3><div class="muted">${esc2(h.customer||'No customer')} · Deleted ${esc2(String(a.deletedAt||'').slice(0,10))}</div></div><button class="btn soft" data-office-restore="${esc2(a.officeJobId)}">Restore</button></div></div>`}).join('');
    const html = `<h2>Office-Prepared Inspections</h2><p class="muted">Deleted jobs stay hidden after refresh and future syncs.</p>${cards||'<div class="card muted">No office-prepared inspections are waiting.</div>'}${archived.length?`<details class="component" style="margin-top:14px"><summary><span class="grow">Deleted Office Jobs</span><span class="badge">${archived.length}</span></summary><div class="body">${archiveCards}</div></details>`:''}`;
    if (typeof show === 'function') show(html);
    setTimeout(() => {
      document.querySelectorAll('[data-office-job]').forEach(b => b.onclick = () => {const h=visible.find(x=>cleanId(x.officeJobId)===cleanId(b.dataset.officeJob));if(typeof closeModal==='function')closeModal();importJob(h);});
      document.querySelectorAll('[data-office-delete]').forEach(b => b.onclick = () => {const h=visible.find(x=>cleanId(x.officeJobId)===cleanId(b.dataset.officeDelete));if(!h||!confirm(`Remove ${h.address||'this office job'} from InspectAI? It will stay hidden after refresh and future syncs.`))return;archiveOfficeJob(h.officeJobId,h);openOfficeJobs();});
      document.querySelectorAll('[data-office-restore]').forEach(b => b.onclick = () => {restoreOfficeJob(b.dataset.officeRestore);openOfficeJobs();});
    }, 0);
  }

  function addUI() {
    const home = document.getElementById('home');
    if (home && !document.getElementById('officeJobsBtn')) {
      const actions = home.querySelector('.actions');
      if (actions) {
        const b = document.createElement('button');
        b.id = 'officeJobsBtn';
        b.className = 'btn green';
        b.innerHTML = '▣ Office Jobs';
        b.onclick = openOfficeJobs;
        actions.prepend(b);
      }
    }

    const settings = document.getElementById('settings');
    if (settings && !document.getElementById('officeSyncCard')) {
      const c = document.createElement('div');
      c.id = 'officeSyncCard';
      c.innerHTML = '<h2>Back Office Sync</h2><div class="card"><p><b>Front Office → Back Office → Field Inspection</b></p><p class="muted">Office-verified customer, property, scheduling, notes, and concerns are imported without retyping.</p><button class="btn green" onclick="window.APAIOfficeSync.openOfficeJobs()">Open Office Jobs</button></div>';
      settings.prepend(c);
    }
  }

  function install() { addUI(); }
  install();
  new MutationObserver(install).observe(document.documentElement, {subtree:true, childList:true});
  try { new BroadcastChannel('apai-data-pipeline').onmessage = e => { if (e.data?.type === 'inspection-handoff') addUI(); }; } catch {}

  window.APAIOfficeSync = {openOfficeJobs, importJob, updateCloudStatus, getAuthToken, archiveOfficeJob, restoreOfficeJob, isDeleted};
})();