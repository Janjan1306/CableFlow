import assert from 'node:assert/strict';
const text = v => typeof v==='string' && v.trim().length>0;
const number = v => Number.isFinite(v) && v>0;
const bool = v => typeof v==='boolean';
const one = (...values)=> v=>values.includes(v);
const types = {
 application:text, shielding:bool, armour:bool,
 environment:one('indoor','outdoor','marine','underground'),
 operating_condition:one('fixed','continuous_motion','handheld'),
 marine_certification:bool, voltage:text, temperature_c:Number.isFinite,
 cores:v=>Number.isSafeInteger(v)&&v>0, size_mm2:number, colour:text, quantity_m:number
};
export const empty=()=>Object.fromEntries(Object.keys(types).map(k=>[k,null]));
export const required=['application','shielding','environment','operating_condition','cores','size_mm2','voltage'];
export function check(input, extraction){
 const {requirements:r,evidence,issues}=extraction;
 assert(text(input.text)&&one('vi','en')(input.language));
 assert.deepEqual(Object.keys(r).sort(),Object.keys(types).sort());
 assert(Array.isArray(issues)&&issues.every(text));
 for(const [k,v] of Object.entries(r)){
  if(v===null)continue;
  assert(types[k](v),k);
  assert(text(evidence[k])&&input.text.includes(evidence[k]),'source '+k);
 }
 assert(Object.keys(evidence).every(k=>Object.hasOwn(types,k)&&r[k]!==null));
 const keys=[...required];
 if(r.environment==='marine')keys.push('marine_certification');
 const missing=keys.filter(k=>r[k]===null);
 return {status:issues.length?'needs_review':missing.length?'needs_info':'awaiting_confirmation',missing};
}
export function validatePicks(picks,eligible){
 assert(Array.isArray(picks)&&picks.length<=3);
 assert(new Set(picks.map(p=>p.variant_id)).size===picks.length);
 for(const p of picks){
  const matches=eligible.filter(v=>v.variant_id===p.variant_id&&v.group_id===p.group_id);
  assert(matches.length===1 && matches[0].verified===true && text(matches[0].source_ref));
 }
}
