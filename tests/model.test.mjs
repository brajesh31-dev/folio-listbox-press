import {test} from "node:test";
import assert from "node:assert/strict";
import {entries,initial,valid,blocked,ids,observe,change,apply,same} from "../site/model.mjs";
const codes=["P01","P02","P03","C01","C02","C03","G01","G02"];
const maskOf=values=>values.reduce((n,id)=>n+2**codes.indexOf(id),0);
const selectedFrom=mask=>codes.filter((_,i)=>Math.floor(mask/2**i)%2===1);
function oracle(s){
  const excluded=["P03"];
  if(s.optionOff)excluded.push("P01");
  if(s.groupOff)excluded.push("C01","C02","C03");
  const selected=selectedFrom(s.mask),eligible=selected.filter(x=>!excluded.includes(x));
  return {excluded,selected,eligible,retained:selected.filter(x=>excluded.includes(x))};
}
test("all 1024 draft states and five transitions against independent list oracle",()=>{
  let n=0;
  for(let mask=0;mask<256;mask++)for(const optionOff of [false,true])for(const groupOff of [false,true]){
    const s={mask,optionOff,groupOff},o=oracle(s);
    assert.ok(valid(s));assert.equal(blocked(s),maskOf(o.excluded));
    assert.deepEqual(ids(mask),o.selected);
    assert.deepEqual(observe(s),{selected:o.selected,eligible:o.eligible,retained:o.retained});
    const enabled=codes.filter(id=>!o.excluded.includes(id));
    assert.deepEqual(change(s,"toggle-option"),{...s,optionOff:!optionOff});
    assert.deepEqual(change(s,"toggle-group"),{...s,groupOff:!groupOff});
    assert.deepEqual(change(s,"add-enabled"),{...s,mask:maskOf([...new Set([...o.selected,...enabled])])});
    assert.deepEqual(change(s,"clear-enabled"),{...s,mask:maskOf(o.retained)});
    assert.deepEqual(change(s,"clear-all"),{...s,mask:0});
    n++;
  }
  assert.equal(n,1024);
});
test("complete applied/draft cross product verifies local receipt and transaction",()=>{
  const states=[];
  for(let mask=0;mask<256;mask++)for(const optionOff of [false,true])for(const groupOff of [false,true]){
    const s={mask,optionOff,groupOff};states.push(s);
  }
  let n=0,changed=0;
  for(const draft of states){
    const eligible=oracle(draft).eligible;
    for(const prior of states){
      const result=apply(prior,draft,eligible),expected=JSON.stringify(prior)!==JSON.stringify(draft);
      assert.equal(result.changed,expected);
      assert.deepEqual(result.next,expected?draft:prior);
      if(expected)changed++;n++;
    }
  }
  assert.equal(n,1048576);assert.equal(changed,1047552);
});
test("initial exact retained disabled and invalid inputs",()=>{
  assert.deepEqual(entries.map(r=>r.id),codes);
  assert.deepEqual(observe(initial),{selected:["P01","P03","C01"],eligible:["P01","C01"],retained:["P03"]});
  assert.deepEqual(observe(change(change(initial,"toggle-option"),"toggle-group")),
    {selected:["P01","P03","C01"],eligible:[],retained:["P01","P03","C01"]});
  assert.ok(same(initial,{mask:13,optionOff:false,groupOff:false}));
  for(const s of [null,{}, {...initial,mask:-1},{...initial,mask:256},{...initial,mask:1.5},
    {...initial,optionOff:0},{...initial,groupOff:"false"}]){
    assert.equal(valid(s),false);assert.throws(()=>observe(s),RangeError);
  }
  for(const data of [[],["P01","P03","C01"],["C01","P01"],Array(2),null]){
    assert.throws(()=>apply(initial,initial,data),RangeError);
  }
  assert.throws(()=>change(initial,"other"),RangeError);
});
