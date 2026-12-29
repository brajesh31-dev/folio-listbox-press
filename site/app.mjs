import {entries,initial,observe,change,apply} from "./model.mjs";
const $=id=>document.getElementById(id);
const list=$("specimens"),opts=Array.from(list.options);
let applied={...initial},draft={...initial},history=[];
const textList=ids=>ids.join(", ")||"none";
const svg=(tag,attrs)=>{
  const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));return node;
};
function paint(id,s){
  const g=$(id),o=observe(s);
  g.replaceChildren(svg("rect",{width:300,height:170,fill:"#f3e7d2"}));
  for(const r of entries){
    const selected=o.selected.includes(r.id),eligible=o.eligible.includes(r.id);
    const x=8+(r.i%4)*74,y=10+Math.floor(r.i/4)*78;
    const attrs={x,y,width:62,height:66,fill:r.color,stroke:"#253b46",
      "stroke-width":eligible?5:selected?3:1,"data-id":r.id,
      "data-state":eligible?"eligible":selected?"retained":"not-selected"};
    if(selected&&!eligible)attrs["stroke-dasharray"]="5 3";
    g.append(svg("rect",attrs));
    const label=svg("text",{x:x+31,y:y+40,"font-size":12,"font-family":"monospace",
      "text-anchor":"middle",fill:"#253b46"});
    label.textContent=r.id;g.append(label);
  }
}
function selected(){return Array.from(list.selectedOptions,x=>x.value);}
function formEntries(){return new FormData($("form")).getAll("specimen");}
function sync(){
  opts[0].disabled=draft.optionOff;$("cloth").disabled=draft.groupOff;
  for(const [i,opt] of opts.entries())opt.selected=Boolean(draft.mask&(1<<i));
}
function readDraft(){
  const mask=opts.reduce((m,opt,i)=>opt.selected?m|(1<<i):m,0);
  draft={mask,optionOff:opts[0].disabled,groupOff:$("cloth").disabled};
}
function snapshotText(s){
  const o=observe(s);return "selected "+textList(o.selected)+" / eligible "+textList(o.eligible);
}
function draw(){
  const raw=selected(),eligible=formEntries(),retained=raw.filter(id=>!eligible.includes(id));
  $("selected-receipt").textContent="selectedOptions: "+textList(raw);
  $("formdata-receipt").textContent="FormData: "+textList(eligible);
  $("retained-receipt").textContent="Retained disabled: "+textList(retained);
  $("toggle-option").textContent=draft.optionOff?"Enable P01":"Disable P01";
  $("toggle-group").textContent=draft.groupOff?"Enable Cloth group":"Disable Cloth group";
  $("draft-receipt").textContent=snapshotText(draft);paint("draft-proof",draft);
  $("applied-receipt").textContent=snapshotText(applied);paint("applied-proof",applied);
  $("history").textContent=String(history.length);$("undo").disabled=!history.length;
}
list.addEventListener("input",()=>{readDraft();draw();});
list.addEventListener("change",()=>{readDraft();draw();});
for(const action of ["toggle-option","toggle-group","add-enabled","clear-enabled","clear-all"]){
  $(action).addEventListener("click",()=>{readDraft();draft=change(draft,action);sync();draw();});
}
$("form").addEventListener("submit",e=>{
  e.preventDefault();readDraft();
  let result;
  try{result=apply(applied,draft,formEntries());}
  catch{ $("status").textContent="Native receipt mismatch; applied unchanged.";return;}
  if(result.changed){history.push({...applied});applied=result.next;}
  draw();$("status").textContent=result.changed?"Snapshot applied.":"No applied change.";
});
$("undo").addEventListener("click",()=>{
  if(!history.length)return;
  applied=history.pop();draft={...applied};sync();draw();$("status").textContent="Previous snapshot restored.";
});
$("reset").addEventListener("click",()=>{
  applied={...initial};draft={...initial};history=[];sync();draw();$("status").textContent="Initial snapshot restored.";
});
sync();draw();
