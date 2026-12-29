const rows=[
  ["P01","Ochre","Paper","#ba8c41"],["P02","Ivory","Paper","#e7d6b3"],
  ["P03","Frost","Paper","#a2b7bd"],["C01","Moss","Cloth","#667954"],
  ["C02","Indigo","Cloth","#485e84"],["C03","Rust","Cloth","#aa6248"],
  ["G01","Amber","Glaze","#cc9e5a"],["G02","Slate","Glaze","#68787d"]
];
export const entries=Object.freeze(rows.map(([id,name,group,color],i)=>
  Object.freeze({id,name,group,color,i})));
export const initial=Object.freeze({mask:13,optionOff:false,groupOff:false});
export function valid(s){
  return Boolean(s&&Number.isInteger(s.mask)&&s.mask>=0&&s.mask<256
    &&typeof s.optionOff==="boolean"&&typeof s.groupOff==="boolean");
}
function check(s){if(!valid(s))throw new RangeError("Invalid listbox state");}
export function blocked(s){
  check(s);return 4|(s.optionOff?1:0)|(s.groupOff?56:0);
}
export function ids(mask){
  if(!Number.isInteger(mask)||mask<0||mask>=256)throw new RangeError("Invalid mask");
  return entries.filter(r=>Boolean(mask&(1<<r.i))).map(r=>r.id);
}
export function observe(s){
  check(s);const disabled=blocked(s);
  return {selected:ids(s.mask),eligible:ids(s.mask&~disabled),retained:ids(s.mask&disabled)};
}
export function change(s,action){
  check(s);
  if(action==="toggle-option")return {...s,optionOff:!s.optionOff};
  if(action==="toggle-group")return {...s,groupOff:!s.groupOff};
  if(action==="add-enabled")return {...s,mask:s.mask|(255&~blocked(s))};
  if(action==="clear-enabled")return {...s,mask:s.mask&blocked(s)};
  if(action==="clear-all")return {...s,mask:0};
  throw new RangeError("Unknown listbox action");
}
export function same(a,b){return a.mask===b.mask&&a.optionOff===b.optionOff&&a.groupOff===b.groupOff;}
export function apply(applied,draft,observed){
  check(applied);check(draft);
  const eligible=observe(draft).eligible;
  if(!Array.isArray(observed)||observed.length!==eligible.length
    ||!Array.from(observed).every((id,i)=>id===eligible[i]))throw new RangeError("Native receipt mismatch");
  const changed=!same(applied,draft);
  return {next:changed?{...draft}:applied,changed};
}
