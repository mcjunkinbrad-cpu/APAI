/* Capture approved completed inspection findings, never client identity or photographs. */
(function(w){'use strict';
const cap=x=>String(x??'').trim().slice(0,12000);
async function captureCompleted(job){
 if(!job||job.status!=='Complete'||!job.id||!w.WatsonLearning)return;
 const key='inspectai_watson_completed_'+job.id;
 const findings=Array.isArray(job.findings)?job.findings:[];
 const signature=JSON.stringify(findings.map(f=>[f.id,f.title,f.description,f.recommendation,f.room,f.level]));
 // Only recapture when content changed; no client names, address, photos or contact data.
 if(localStorage.getItem(key)===signature)return;
 for(const f of findings){
  const note=cap([f.title,f.description,f.recommendation].filter(Boolean).join(' | '));
  if(!note)continue;
  await w.WatsonLearning.rememberInspection({inspectionId:cap(job.id),area:cap(f.room),observation:cap(f.description||f.title),note});
 }
 localStorage.setItem(key,signature);
}
w.WatsonLearningBridge={captureCompleted};
})(window);
