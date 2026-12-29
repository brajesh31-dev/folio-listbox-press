const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/folio-listbox-press/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[],requests=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>requests.push(r));
  assert.equal((await p.goto(url)).status(),200);
  await p.getByRole("link",{name:"Enter the listbox bench ↗"}).click();
  const read=id=>p.locator("#"+id).textContent(),l=id=>p.locator("#"+id);
  const click=async id=>{
    if(width<=390)await l(id).tap();else await l(id).click();
  };
  const native=()=>l("specimens").evaluate(el=>({
    selected:Array.from(el.selectedOptions,e=>e.value),
    data:new FormData(el.form).getAll("specimen"),
    groups:Array.from(el.querySelectorAll("optgroup"),g=>[g.label,g.disabled])
  }));
  const states=id=>l(id).locator("[data-id]").evaluateAll(els=>
    els.map(el=>[el.getAttribute("data-id"),el.getAttribute("data-state")]));
  await p.waitForFunction(()=>document.querySelector("#draft-proof [data-id]"));
  const original=await states("applied-proof");
  assert.equal(await l("specimens").evaluate(el=>el.multiple),true);
  assert.deepEqual(await native(),{selected:["P01","P03","C01"],data:["P01","C01"],
    groups:[["Paper",false],["Cloth",false],["Glaze",false]]});
  assert.deepEqual(original.slice(0,4),[["P01","eligible"],["P02","not-selected"],
    ["P03","retained"],["C01","eligible"]]);
  const frost=l("draft-proof").locator('[data-id="P03"]');
  assert.deepEqual(await frost.evaluate(el=>["x","y","stroke-width","stroke-dasharray"].map(k=>el.getAttribute(k))),
    ["156","10","3","5 3"]);
  await click("toggle-option");await click("toggle-group");
  assert.deepEqual(await native(),{selected:["P01","P03","C01"],data:[],
    groups:[["Paper",false],["Cloth",true],["Glaze",false]]});
  assert.deepEqual(await l("specimens").locator('option[value="C01"]').evaluate(el=>
    [el.selected,el.disabled,el.matches(":disabled")]),[true,false,true]);
  assert.equal(await read("retained-receipt"),"Retained disabled: P01, P03, C01");
  assert.equal(await read("formdata-receipt"),"FormData: none");
  assert.deepEqual(await states("applied-proof"),original);
  await click("add-enabled");
  assert.deepEqual((await native()).selected,["P01","P02","P03","C01","G01","G02"]);
  assert.deepEqual((await native()).data,["P02","G01","G02"]);
  await click("clear-enabled");
  assert.deepEqual((await native()).selected,["P01","P03","C01"]);
  assert.deepEqual((await native()).data,[]);
  await click("apply");assert.equal(await read("history"),"1");
  assert.deepEqual((await states("applied-proof")).slice(0,4),[["P01","retained"],
    ["P02","not-selected"],["P03","retained"],["C01","retained"]]);
  await click("toggle-group");assert.deepEqual((await native()).data,["C01"]);
  await click("apply");assert.equal(await read("history"),"2");
  assert.equal(await l("applied-proof").locator('[data-id="C01"]').getAttribute("stroke-width"),"5");
  await click("undo");assert.equal(await read("history"),"1");
  assert.equal((await native()).groups[1][1],true);assert.deepEqual((await native()).data,[]);
  await click("reset");assert.deepEqual(await states("applied-proof"),original);
  assert.equal(await read("history"),"0");
  await click("clear-all");
  assert.deepEqual((await native()).selected,[]);
  await l("specimens").focus();await p.keyboard.press("Home");await p.keyboard.press("Shift+ArrowDown");
  assert.deepEqual((await native()).selected,["P01","P02"]);
  assert.deepEqual((await native()).data,["P01","P02"]);
  assert.equal(await read("selected-receipt"),"selectedOptions: P01, P02");
  await l("specimens").selectOption(["P02","G02"]);
  assert.deepEqual((await native()).selected,["P02","G02"]);
  assert.deepEqual((await native()).data,["P02","G02"]);
  await click("apply");assert.equal(await read("history"),"1");
  assert.equal(await read("applied-receipt"),"selected P02, G02 / eligible P02, G02");
  await click("apply");assert.equal(await read("history"),"1");
  await click("undo");assert.deepEqual(await states("applied-proof"),original);
  assert.deepEqual((await native()).selected,["P01","P03","C01"]);
  await click("clear-enabled");
  assert.deepEqual((await native()).selected,["P03"]);assert.deepEqual((await native()).data,[]);
  await click("clear-all");assert.deepEqual((await native()).selected,[]);
  await click("reset");assert.deepEqual(await states("applied-proof"),original);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  for(const route of ["","work.html","notes.html"]){
    assert.equal((await p.goto(url+route)).status(),200);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  assert.ok(requests.every(r=>r.method()==="GET"&&r.url().startsWith(url)));
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
