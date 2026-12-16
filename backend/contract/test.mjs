import assert from 'node:assert/strict';
import fs from 'node:fs';
import {check,validatePicks} from './contract.mjs';
const load=k=>JSON.parse(fs.readFileSync(k+'.json'));
const i=load('input'),x=load('extraction');
assert.deepEqual(check(i,x).missing,load('response').missing);
for(const [k,v] of [['cores',1.5],['size_mm2','1,5'],['armour',true],['shielding','yes'],['size_mm2',0],['stock',10]]){
 const y=structuredClone(x); y.requirements[k]=v; assert.throws(()=>check(i,y));
}
assert.equal(check(i,{...x,issues:['conflict']}).status,'needs_review');
const p={group_id:'TEST',variant_id:'TEST01'},a=[{...p,verified:true,source_ref:'TEST p.1'}];
validatePicks([p],a);
assert.throws(()=>validatePicks([p],[]));
assert.throws(()=>validatePicks([p,p],a));
assert.throws(()=>validatePicks([p],[{...a[0],verified:false}]));
console.log('12 checks passed');
