const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 for(const viewport of [{width:360,height:780},{width:1366,height:768}]){
 const page=await browser.newPage({viewport});
 // Do not contact production Supabase or third-party services.
 await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
 for(const name of ['index.html','market.html','store.html']){
 const response=await page.goto('http://127.0.0.1:8765/'+name);
 assert.equal(response.status(),200);
 assert.ok(await page.title());
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
 assert.equal(overflow,false,name+' horizontal overflow '+viewport.width);
 }
 await page.goto('http://127.0.0.1:8765/store.html');
 await page.evaluate(()=>{
 const root=document.createElement('div');root.id='testGallery';document.body.append(root);
 window.SharkzenVideos.gallery(root,[{title:'Primero',url:'https://youtu.be/dQw4w9WgXcQ'},{title:'Segundo',url:'https://www.youtube.com/shorts/abcdefghijk'}]);
 });
 const gallery=page.locator('#testGallery');
 assert.equal(await gallery.locator('iframe').count(),1);
 assert.match(await gallery.locator('h3').innerText(),/Primero/);
 await gallery.getByRole('button',{name:'Video siguiente'}).click();
 assert.match(await gallery.locator('h3').innerText(),/Segundo/);
 assert.equal(await gallery.locator('iframe').count(),1);
 assert.equal(await gallery.locator('.sz-video-stage.vertical').count(),1);
 await gallery.getByRole('button',{name:'Video anterior'}).click();
 assert.match(await gallery.locator('h3').innerText(),/Primero/);
 await page.evaluate(()=>window.SharkzenVideos.clear(document.getElementById('testGallery')));
 assert.equal(await gallery.locator('iframe').count(),0);
 await page.goto('about:blank');
 await page.evaluate(()=>{
 document.body.innerHTML='<input id="search"><select id="marketCategory" hidden><option value="">Todas</option></select><select id="sort"><option value="recent">Recientes</option></select><span id="count"></span><p id="status"></p><div id="cards"></div><dialog id="detail"><button id="close">Cerrar</button><div id="detailBody"></div></dialog>';
 window.supabaseClient={
 from(table){
 const query={select(){return query},eq(){return query},order(){return query},in(){return query},limit(){return query},
 then(resolve,reject){
 const data=table==='products'?[{name:'Café',company_id:'demo',price:80,categories:{name:'Bebidas',company_id:'demo'},image_urls:['demo/primera.png','demo/segunda.png']},{name:'Galletas',company_id:'demo',price:30,categories:{name:'Alimentos',company_id:'demo'}}]:[];
 return Promise.resolve({data,error:null}).then(resolve,reject);
 }};
 return query;
 },
 storage:{from(){return {getPublicUrl(path){return {data:{publicUrl:'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#'+path}}}}}}
 };
 });
 await page.addScriptTag({content:require('node:fs').readFileSync(require('node:path').join(__dirname,'../market.js'),'utf8')});
 await page.locator('#marketCategory option[value=bebidas]').waitFor({state:'attached'});
 await page.locator('#marketCategory').selectOption('alimentos');
 assert.match(await page.locator('#cards').innerText(),/Galletas/);
 assert.doesNotMatch(await page.locator('#cards').innerText(),/Café/);
 await page.locator('#marketCategory').selectOption('bebidas');
 await page.locator('#search').fill('cafe');
 await page.getByRole('button',{name:'Ver producto'}).click();
 const detail=page.locator('#detail');
 assert.match(await detail.locator('img').getAttribute('src'),/primera/);
 await detail.getByRole('button',{name:'Foto siguiente'}).click();
 assert.match(await detail.locator('img').getAttribute('src'),/segunda/);
 assert.equal(await detail.getByRole('button',{name:'Foto siguiente'}).isDisabled(),true);
 await detail.getByRole('button',{name:'Foto anterior'}).click();
 assert.match(await detail.locator('[aria-live]').innerText(),/1 de 2/);
 await page.goto('about:blank');
 await page.evaluate(()=>{
 document.body.replaceChildren();
 document.body.innerHTML='<select id="commercialCompany"><option value="demo">Demo</option></select><div id="commercialPanel"><section><h3>SHARKZEN AI · Asistente comercial</h3></section></div>';
 window.supabaseClient={auth:{onAuthStateChange(){}},from(table){
 const filters={};let single=false;
 const q={select(){return q},eq(k,v){filters[k]=v;return q},not(){return q},is(){return q},order(){return q},limit(){return q},maybeSingle(){single=true;return q},then(resolve,reject){
 const rows=table==='leads'?[{id:'a',display_name:'Ana'},{id:'b',display_name:'Beto'}]:[{id:'p',name:'Producto demo',price:100}];
 const selected=rows.filter(x=>!filters.id||x.id===filters.id);
 return Promise.resolve({data:single?(selected[0]||null):selected,error:null}).then(resolve,reject);
 }};return q;
 }};
 });
 await page.addScriptTag({content:require('node:fs').readFileSync(require('node:path').join(__dirname,'../sales-assistant.js'),'utf8')});
 const form=page.locator('#commercialPanel form').first();
 await form.locator('[name=product] option[value=p]').waitFor({state:'attached'});
 await page.evaluate(()=>{
 for(const leadId of ['a','b'])document.dispatchEvent(new CustomEvent('sz:prepare-followup',{detail:{companyId:'demo',leadId}}));
 });
 await page.waitForFunction(()=>document.querySelector('#commercialPanel form [name=lead]').value==='b');
 await form.locator('[name=product]').selectOption('p');
 await form.getByRole('button',{name:'Preparar borrador'}).click();
 await page.waitForFunction(()=>document.querySelector('#commercialPanel textarea').value.includes('Producto demo'));
 assert.match(await page.locator('#commercialPanel textarea').first().inputValue(),/duda pendiente/);
 await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
