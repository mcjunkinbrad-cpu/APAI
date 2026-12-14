/* APAI Back Office Data Pipeline v1.3
   Front Office -> Back Office -> Inspection App
   Uses the verified American Property Supabase project configuration.
*/
(() => {
  'use strict';
  if (window.__APAI_BACKOFFICE_PIPELINE_V13__) return;
  window.__APAI_BACKOFFICE_PIPELINE_V13__ = true;

  const SUPABASE_URL = 'https://vldwvrwyhltfawmmzgfx.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_bhmmYzNxdhEXk8AbFmIwsQ_H5Y_hQoF';
  const TABLE = 'apai_jobs';
  const HANDOFF_KEY = 'apai_field_handoffs_v1';  const FETCH_TIMEOUT_MS = 15000;

  let loading = false;
  let intakeJobs = [];
  let selectedIntake = null;

  const byId = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
  const getToken = () => sessionStorage.getItem('apai_supabase_token') || '';

  function withTimeout(ms = FETCH_TIMEOUT_MS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    return { controller, clear: () => clearTimeout(timer) };
  }

  async function api(path, options = {}) {
    const token = getToken();
    if (!token) throw new Error('Sign in to the Back Office before loading Front Office requests.');
    const timeout = withTimeout();
    try {
      const response = await fetch(SUPABASE_URL + path, {
        ...options,
        signal: timeout.controller.signal,
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Prefer: options.prefer || 'return=representation',
          ...(options.headers || {})
        }
      });
      const text = await response.text();
      let body = null;
      try { body = text ? JSON.parse(text) : null; } catch { body = text; }
      if (!response.ok) {
        const message = body?.message || body?.error_description || body?.hint || `Request failed (${response.status})`;
        throw new Error(message);
      }
      return body;
    } catch (error) {
      if (error?.name === 'AbortError') throw new Error('The request timed out. Select Refresh Requests to try again.');
      throw error;
    } finally {
      timeout.clear();
    }
  }

  function ensureStyles() {
    if (byId('apaiPipelineStyles')) return;
    const style = document.createElement('style');
    style.id = 'apaiPipelineStyles';
    style.textContent = `
      .apai-pipeline-wrap{margin-bottom:16px}
      .apai-pipeline-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
      .apai-pipeline-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}
      .apai-intake-card{border:1px solid #35b5ff44;border-radius:15px;padding:14px;background:#081521;box-shadow:inset 1px 1px #ffffff0b}
      .apai-intake-card h3{margin:0 0 5px}.apai-intake-meta{color:#9bb0c5;font-size:13px;margin:3px 0}
      .apai-intake-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
      .apai-intake-badge{display:inline-block;padding:4px 8px;border-radius:99px;background:#17324b;color:#65c8ff;font-size:11px;font-weight:900}
      .apai-pipeline-status{margin-top:10px;color:#b9e5ff}.apai-pipeline-error{color:#ff9aa5}
      #apaiPipelineReviewModal .dialog{width:min(1060px,100%);background:#0d1724;border:1px solid #245777}#apaiPipelineReviewModal .apai-review-grid{display:flex;flex-direction:column;gap:0}#apaiPipelineReviewModal .field{margin:6px 0 8px}#apaiPipelineReviewModal .field label{font-size:14px;letter-spacing:0;text-transform:none;color:#c3d0de}#apaiPipelineReviewModal .field input,#apaiPipelineReviewModal .field select,#apaiPipelineReviewModal .field textarea{background:#07111e;border-color:#35516b;border-radius:14px;padding:13px}#apaiPipelineReviewModal .choice-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:5px 0 10px}#apaiPipelineReviewModal .choice-row.five{grid-template-columns:repeat(5,minmax(0,1fr))}#apaiPipelineReviewModal .choice-row.six{grid-template-columns:repeat(6,minmax(0,1fr))}#apaiPipelineReviewModal .choice{border:1px solid #35516b;background:#07111e;color:#dce7f4;border-radius:12px;min-height:44px;font-weight:700;cursor:pointer}#apaiPipelineReviewModal .choice[aria-pressed=true]{background:#146da7;border-color:#50c4ff;box-shadow:0 0 12px #219aff50;color:white}#apaiPipelineReviewModal .choice:focus-visible{outline:2px solid #ffc450}#apaiPipelineReviewModal .office-extra{border-top:1px solid #35516b;margin-top:14px;padding-top:12px}#apaiPipelineReviewModal .office-extra h3{color:#b6cce0}#apaiPipelineReviewModal .gold-submit{width:100%;background:linear-gradient(#ffc957,#ef9a12);color:#101722;border:1px solid #ffd77a;border-radius:15px;padding:14px;font-weight:900}#apaiPipelineReviewModal .actions{display:flex;flex-wrap:wrap}#apaiPipelineReviewModal .actions .gold-submit{flex:1 1 260px}@media(max-width:600px){#apaiPipelineReviewModal .choice-row,#apaiPipelineReviewModal .choice-row.five,#apaiPipelineReviewModal .choice-row.six{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:700px){.apai-pipeline-grid,.apai-review-grid{grid-template-columns:1fr}.apai-review-grid .full{grid-column:auto}}
    `;
    document.head.appendChild(style);
  }

  function ensurePanel() {
    const leadsPage = byId('leads');
    if (!leadsPage) return null;
    let wrap = byId('apaiFrontOfficePipeline');
    if (wrap) return wrap;
    wrap = document.createElement('section');
    wrap.id = 'apaiFrontOfficePipeline';
    wrap.className = 'card apai-pipeline-wrap';
    wrap.innerHTML = `
      <div class="apai-pipeline-head">
        <div>
          <div class="label">Unified Intake</div>
          <h2 style="margin:4px 0">Front Office Pipeline</h2>
          <div class="muted">Review customer requests, verify property details, and create the field inspection handoff.</div>
        </div>
        <button type="button" class="btn" id="apaiPipelineRefresh">Refresh Requests</button>
      </div>
      <div id="apaiPipelineStatus" class="apai-pipeline-status">Ready to load Front Office requests.</div>
      <div id="apaiPipelineGrid" class="apai-pipeline-grid"></div>`;
    const head = leadsPage.querySelector('.head');
    if (head) head.insertAdjacentElement('afterend', wrap); else leadsPage.prepend(wrap);
    byId('apaiPipelineRefresh').addEventListener('click', () => loadPipeline(true));
    return wrap;
  }

  function normalizeOfficeJob(job) {
    const p = job.property_data || {};
    return {
      id: job.id || job.office_job_id,
      officeJobId: job.office_job_id || job.id,
      name: job.customer_name || job.full_name || job.name || 'Customer',
      phone: job.phone || '', email: job.email || '',
      type: job.service || job.inspection_type || job.lead_type || 'Inspection',
      address: job.property_address || job.address || '',
      date: job.scheduled_date || job.date || '', time: job.scheduled_time || job.time || '',
      price: job.price || '', status: job.status || 'New Lead',
      notes: [job.customer_concerns, job.office_notes].filter(Boolean).join('\n'),
      propertyData: p, created: job.created_at || new Date().toISOString(), source: 'Supabase'
    };
  }
  function syncBackOfficeJobs(rows) {
    if (!window.data || !Array.isArray(window.data.jobs)) return;
    const localOnly = window.data.jobs.filter(j => j.source !== 'Supabase');
    const cloudJobs = rows.filter(j => !['Cancelled','Archived'].includes(j.status)).map(normalizeOfficeJob);
    const merged = [...localOnly, ...cloudJobs];
    window.data.jobs = [...new Map(merged.map(j => [j.officeJobId || j.id, j])).values()];
    localStorage.setItem('apai_backoffice_v3', JSON.stringify(window.data));
    if (typeof window.renderAll === 'function') window.renderAll();
  }

  function renderPipeline(message = '') {
    const wrap = ensurePanel();
    if (!wrap) return;
    const status = byId('apaiPipelineStatus');
    const grid = byId('apaiPipelineGrid');
    if (message) status.textContent = message;
    status.classList.remove('apai-pipeline-error');
    const openJobs = intakeJobs.filter(job => !['Inspection Created', 'Cancelled'].includes(job.status));
    if (!openJobs.length) {
      grid.innerHTML = '<div class="muted">No Front Office requests are waiting for review.</div>';
      return;
    }
    grid.innerHTML = openJobs.map(job => {
      const p = job.property_data || {};
      const details = [
        p.bedrooms && `${p.bedrooms} bed`,
        p.bathrooms && `${p.bathrooms} bath`,
        p.stories && `${p.stories} stories`
      ].filter(Boolean).join(' · ');
      return `<article class="apai-intake-card">
        <span class="apai-intake-badge">${esc(job.status || 'New Lead')}</span>
        <h3>${esc(job.customer_name || 'Customer')}</h3>
        <div class="apai-intake-meta">${esc(job.phone || '')}${job.email ? ` · ${esc(job.email)}` : ''}</div>
        <div><b>${esc(job.service || 'Inspection Request')}</b></div>
        <div class="apai-intake-meta">${esc(job.property_address || 'Address pending')}</div>
        <div class="apai-intake-meta">${esc(details)}</div>
        <div class="apai-intake-actions">
          <button type="button" class="btn primary" data-review-intake="${esc(job.id)}">Review / Create Job</button>
        </div>
      </article>`;
    }).join('');
  }

  async function loadPipeline(force = false) {
    if (loading) return;
    const wrap = ensurePanel();
    if (!wrap) return;
    const status = byId('apaiPipelineStatus');
    if (!getToken()) {
      status.classList.add('apai-pipeline-error');
      status.textContent = 'Sign in to load Front Office requests.';
      return;
    }
    if (!force && intakeJobs.length) {
      renderPipeline(`${intakeJobs.length} request(s) loaded.`);
      return;
    }
    loading = true;
    status.classList.remove('apai-pipeline-error');
    status.textContent = 'Loading Front Office requests...';
    try {
      intakeJobs = await api(`/rest/v1/${TABLE}?select=*&order=created_at.desc`);
      renderPipeline(`${intakeJobs.length} request(s) loaded.`);
    } catch (error) {
      status.classList.add('apai-pipeline-error');
      status.textContent = `Pipeline unavailable: ${error.message}`;
    } finally {
      loading = false;
    }
  }

  function ensureReviewModal() {
    let modal = byId('apaiPipelineReviewModal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'apaiPipelineReviewModal';
    modal.className = 'modal';
    modal.innerHTML = `<div class="dialog">
      <div class="dialogtop"><div><div class="label">Front Office Pipeline</div><h2 style="margin:4px 0">Review & Create Job</h2></div><button type="button" class="close" id="apaiPipelineClose">×</button></div>
        <form id="apaiPipelineReviewForm" class="apai-review-grid"><div class="field"><label>Property address</label><input name="address" type="text" required></div><div class="field"><label>Client</label><input name="name" type="text" required></div><div class="field"><label>Client Phone Number</label><input name="phone" type="tel" required></div><div class="field"><label>Client Email Address</label><input name="email" type="email" ></div><div class="field"><label>Inspection type</label><select name="type"><option>Buyer Home Inspection</option><option>Pre-Sale Inspection</option><option>Property Condition Inspection</option><option>Maintenance Inspection</option><option>Warranty Inspection</option><option>Custom Inspection</option><option>Other</option></select></div><div class="field"><label>Stories</label><div class="choice-row " data-choice="stories"><button type="button" class="choice" data-value="1" aria-pressed="false">1</button><button type="button" class="choice" data-value="2" aria-pressed="false">2</button><button type="button" class="choice" data-value="3" aria-pressed="false">3</button><button type="button" class="choice" data-value="4" aria-pressed="false">4</button></div><input type="hidden" name="stories"></div><div class="field"><label>Bedrooms</label><div class="choice-row five" data-choice="bedrooms"><button type="button" class="choice" data-value="0" aria-pressed="false">0</button><button type="button" class="choice" data-value="1" aria-pressed="false">1</button><button type="button" class="choice" data-value="2" aria-pressed="false">2</button><button type="button" class="choice" data-value="3" aria-pressed="false">3</button><button type="button" class="choice" data-value="4" aria-pressed="false">4</button><button type="button" class="choice" data-value="5" aria-pressed="false">5</button><button type="button" class="choice" data-value="6" aria-pressed="false">6</button></div><input type="hidden" name="bedrooms"></div><div class="field"><label>Bathrooms</label><div class="choice-row five" data-choice="bathrooms"><button type="button" class="choice" data-value="0" aria-pressed="false">0</button><button type="button" class="choice" data-value="1" aria-pressed="false">1</button><button type="button" class="choice" data-value="2" aria-pressed="false">2</button><button type="button" class="choice" data-value="3" aria-pressed="false">3</button><button type="button" class="choice" data-value="4" aria-pressed="false">4</button><button type="button" class="choice" data-value="5" aria-pressed="false">5</button><button type="button" class="choice" data-value="6" aria-pressed="false">6</button></div><input type="hidden" name="bathrooms"></div><div class="field"><label>Occupancy</label><div class="choice-row " data-choice="occupancy"><button type="button" class="choice" data-value="Occupied" aria-pressed="false">Occupied</button><button type="button" class="choice" data-value="Vacant" aria-pressed="false">Vacant</button><button type="button" class="choice" data-value="Partially occupied" aria-pressed="false">Partially occupied</button><button type="button" class="choice" data-value="New construction" aria-pressed="false">New construction</button></div><input type="hidden" name="occupancy"></div><div class="field"><label>Utilities available</label><div class="choice-row six" data-choice="utilities"><button type="button" class="choice" data-value="All on" aria-pressed="false">All on</button><button type="button" class="choice" data-value="Electric only" aria-pressed="false">Electric only</button><button type="button" class="choice" data-value="Water only" aria-pressed="false">Water only</button><button type="button" class="choice" data-value="Gas only" aria-pressed="false">Gas only</button><button type="button" class="choice" data-value="Partially on" aria-pressed="false">Partially on</button><button type="button" class="choice" data-value="All off" aria-pressed="false">All off</button></div><input type="hidden" name="utilities"></div><div class="field"><label>Date</label><input name="date" type="date" ></div><div class="field"><label>Inspection Notes</label><textarea name="notes" rows="4" placeholder="Inspection scope, instructions, and notes"></textarea></div><section class="office-extra"><h3>Back Office Administration</h3><div class="field"><label>Appointment Time</label><input name="time" type="time" ></div><div class="field"><label>Price</label><input name="price" type="number" ></div><div class="field"><label>Assigned Inspector</label><input name="inspector" type="text" ></div><div class="field"><label>Approx. Square Footage</label><input name="squareFootage" type="number" ></div><div class="field"><label>Year Built</label><input name="yearBuilt" type="number" ></div><div class="field"><label>Garage / Carport</label><input name="garage" type="text" ></div><div class="field"><label>Attic</label><input name="attic" type="text" ></div><div class="field"><label>Crawlspace</label><input name="crawlspace" type="text" ></div><div class="field"><label>Basement</label><input name="basement" type="text" ></div><div class="field"><label>Customer Concerns</label><textarea name="concerns" rows="3"></textarea></div></section><div id="apaiPipelineReviewStatus" class="muted" aria-live="polite"></div><div class="actions"><button type="button" class="btn" id="apaiPipelineCancel">Cancel</button><button type="submit" class="gold-submit">Create Job &amp; Send to InspectAI</button></div></form>
    </div>`;
    document.body.appendChild(modal);
    byId('apaiPipelineClose').addEventListener('click', closeReview);
    byId('apaiPipelineCancel').addEventListener('click', closeReview);
    byId('apaiPipelineReviewForm').addEventListener('submit', createVerifiedJob);
    return modal;
  }

  function openReview(id) {
    selectedIntake = intakeJobs.find(job => String(job.id) === String(id));
    if (!selectedIntake) return;
    const modal = ensureReviewModal();
    const form = byId('apaiPipelineReviewForm');
    const p = selectedIntake.property_data || {};
    const values = {
      name: selectedIntake.customer_name, phone: selectedIntake.phone, email: selectedIntake.email,
      type: selectedIntake.service, address: selectedIntake.property_address,
      date: selectedIntake.scheduled_date, time: selectedIntake.scheduled_time,
      price: selectedIntake.price, inspector: p.assigned_inspector,
      bedrooms: p.bedrooms, bathrooms: p.bathrooms, stories: p.stories,
      squareFootage: p.square_footage || p.squareFootage, yearBuilt: p.year_built || p.yearBuilt,
      garage: p.garage, attic: p.attic, crawlspace: p.crawlspace, basement: p.basement,
      occupancy: p.occupancy, utilities: p.utilities,
      concerns: selectedIntake.customer_concerns, notes: selectedIntake.office_notes
    };
    Object.entries(values).forEach(([name, value]) => {
      if (form.elements[name]) form.elements[name].value = value ?? '';
    });
    byId('apaiPipelineReviewStatus').textContent = `Office Job ID: ${selectedIntake.office_job_id}`;
    modal.classList.add('open');
  }

  function closeReview() {
    byId('apaiPipelineReviewModal')?.classList.remove('open');
    selectedIntake = null;
  }

  function saveHandoff(job) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(HANDOFF_KEY) || '[]'); } catch { list = []; }
const p = job.property_data || {};
const handoff = {
  officeJobId: job.office_job_id,
  createdAt: new Date().toISOString(),
  customer: job.customer_name || '',
  phone: job.phone || '',
  email: job.email || '',
  address: job.property_address || '',
  service: job.service || 'Inspection',
  date: job.scheduled_date || '',
  time: job.scheduled_time || '',
  price: job.price ?? '',
  status: 'Scheduled',
  notes: job.office_notes || '',
  customerConcerns: job.customer_concerns || '',
  bedrooms: p.bedrooms || '',
  bathrooms: p.bathrooms || '',
  stories: p.stories || '',
  sqft: p.square_footage || p.sqft || '',
  yearBuilt: p.year_built || p.yearBuilt || '',
  occupancy: p.occupancy || '',
  utilities: p.utilities || '',
  agent: p.assigned_inspector || p.agent || ''
};
    const next = list.filter(item => item.officeJobId !== handoff.officeJobId);
    next.push(handoff);
    localStorage.setItem(HANDOFF_KEY, JSON.stringify(next));
  }

  async function createVerifiedJob(event) {
    event.preventDefault();
    if (!selectedIntake) return;
    const form = event.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    const statusEl = byId('apaiPipelineReviewStatus');
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    statusEl.textContent = 'Creating verified job and inspection handoff...';
    const propertyData = {
      bedrooms: f.bedrooms || '', bathrooms: f.bathrooms || '', stories: f.stories || '',
      square_footage: f.squareFootage || '', year_built: f.yearBuilt || '', garage: f.garage || '',
      attic: f.attic || '', crawlspace: f.crawlspace || '', basement: f.basement || '',
      occupancy: f.occupancy || '', utilities: f.utilities || '', assigned_inspector: f.inspector || '',
      source: 'Office Verified', verified_at: new Date().toISOString()
    };
    const patch = {
      customer_name: f.name, phone: f.phone, email: f.email, property_address: f.address,
      service: f.type, scheduled_date: f.date || null, scheduled_time: f.time || null,
      price: f.price ? Number(f.price) : null, status: 'Inspection Created',
      office_notes: f.notes || '', customer_concerns: f.concerns || '',
      property_data: propertyData, updated_at: new Date().toISOString()
    };
    try {
      const updated = await api(`/rest/v1/${TABLE}?id=eq.${encodeURIComponent(selectedIntake.id)}`, {
        method: 'PATCH', body: JSON.stringify(patch)
      });
      const finalJob = { ...selectedIntake, ...patch, ...(Array.isArray(updated) && updated[0] ? updated[0] : {}) };
      saveHandoff(finalJob);
      const backOfficeData = window.data;
      if (backOfficeData?.jobs && !backOfficeData.jobs.some(job => job.officeJobId === finalJob.office_job_id)) {
        backOfficeData.jobs.push({
          id: typeof window.uid === 'function' ? window.uid() : Date.now().toString(36),
          officeJobId: finalJob.office_job_id,
          name: f.name, phone: f.phone, email: f.email, type: f.type, address: f.address,
          date: f.date || '', time: f.time || '', price: f.price || '', status: 'Scheduled',
          notes: [f.concerns && `Customer concerns: ${f.concerns}`, f.notes].filter(Boolean).join('\n'),
          propertyData, created: new Date().toISOString(), source: 'Front Office Pipeline'
        });
        if (typeof window.save === 'function') window.save();
      }
      intakeJobs = intakeJobs.map(job => job.id === selectedIntake.id ? finalJob : job);
      statusEl.textContent = 'Job created and inspection handoff is ready.';
      setTimeout(() => {
        closeReview();
        renderPipeline(`${intakeJobs.length} request(s) loaded.`);
      }, 700);
    } catch (error) {
      statusEl.textContent = `Could not create job: ${error.message}`;
    } finally {
      submit.disabled = false;
    }
  }

  function init() {
    ensureStyles();
    ensurePanel();
    ensureReviewModal();
    document.addEventListener('click', event => {
      const review = event.target.closest('[data-review-intake]');
      if (review) {
        event.preventDefault();
        openReview(review.dataset.reviewIntake);
        return;
      }
      const nav = event.target.closest('.navbtn[data-page="leads"]');
      if (nav) setTimeout(() => loadPipeline(false), 0);
    });
    if (getToken()) setTimeout(() => loadPipeline(false), 250);
    window.APAIPipeline = { refresh: () => loadPipeline(true), config: { url: SUPABASE_URL, table: TABLE } };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
