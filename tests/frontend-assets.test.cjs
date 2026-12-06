const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
for(const page of ['index.html','store.html','market.html'])test(page+' local assets exist and are versioned',()=>{
 const root=path.resolve(__dirname,'..');
 const html=fs.readFileSync(path.join(root,page),'utf8');
 const assets=[...html.matchAll(/(?:src|href)="([a-z][\w-]*\.(?:js|css))(\?[^"]*)?"/g)];
 assert.ok(assets.length>0);
 for(const [,file,version] of assets){assert.ok(fs.existsSync(path.join(root,file)),file);assert.ok(version?.startsWith('?v='),file+' missing version');}
});
