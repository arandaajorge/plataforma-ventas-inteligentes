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
 await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
