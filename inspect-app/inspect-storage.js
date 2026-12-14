/* InspectAI capacity upgrade: existing application API and interface remain unchanged. */
window.InspectStorage=(function(){
 const NAME='InspectAI_ExpandedStorage', STORE='state', KEY='main';
 let database=null, ready=false, pending=null, sequence=Promise.resolve(), failed=false;
 const open=()=>new Promise((resolve,reject)=>{
  if(!window.indexedDB)return reject(new Error('IndexedDB unavailable'));
  const q=indexedDB.open(NAME,1);
  q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains(STORE))q.result.createObjectStore(STORE)};
  q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);
 });
 const get=()=>new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),q=tx.objectStore(STORE).get(KEY);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
 const put=(value)=>new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readwrite');tx.objectStore(STORE).put(value,KEY);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});
 function compact(state){return {settings:state.settings||{},jobs:(state.jobs||[]).map(j=>({...j,media:(j.media||[]).map(m=>({...m,data:m.data?'':m.data}))}))}}
 function warn(e){console.error('InspectAI storage error:',e);if(!failed){failed=true;alert('InspectAI could not save photos to expanded device storage. Please export a full backup before closing this inspection.')}}
 function save(state){
  // Never overwrite an existing IndexedDB snapshot with an incomplete startup cache.
  if(!ready){pending=state;return}
  const snapshot=JSON.parse(JSON.stringify(state));
  sequence=sequence.catch(()=>{}).then(()=>put(snapshot)).then(()=>{
   try{localStorage.setItem('apaInspectV6',JSON.stringify(compact(snapshot)))}catch(e){console.warn('Metadata cache full',e)}
  }).catch(warn);
 }
 async function hydrate(){
  try{
   database=await open();const saved=await get();
   if(saved && Array.isArray(saved.jobs)){
    // IndexedDB is authoritative for photo data; retain current in-memory application references.
    db=saved;
   }
   ready=true;
   // On first upgrade, copy the complete legacy data into IndexedDB before trimming the cache.
   if(!saved)save(db);
   else if(pending && JSON.stringify(compact(pending))!==JSON.stringify(compact(saved))){
    // Startup normalization may have changed metadata. Do not discard stored photos.
    // Existing project changes are persisted on the next user action.
   }
   pending=null;
   if(typeof render==='function')render();
   if(typeof renderWorkspace==='function' && document.querySelector('#inspect.panel.on'))renderWorkspace();
  }catch(e){ready=false;warn(e)}
 }
 return {save,hydrate,flush:()=>sequence};
})();
