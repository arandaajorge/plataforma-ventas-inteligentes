(()=>{"use strict";const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat("es-MX",{style:"currency",currency:"MXN"}).format(n);let rows=[],stores=new Map();function storeLink(s){const a=node('a','Visitar tienda de '+s.title);a.href='store.html?s='+encodeURIComponent(s.slug);return a;}function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}function photo(p,path=p.image_urls?.[0]){if(typeof path==="string"&&path.startsWith(p.company_id+"/")){const img=node("img",undefined,"photo");img.alt=p.name;img.loading="lazy";img.src=supabaseClient.storage.from("product-images").getPublicUrl(path).data.publicUrl;img.onerror=()=>img.replaceWith(node("div","Z","photo placeholder"));return img;}return node("div","Z","photo placeholder");}function detail(p) {
  const body = $("detailBody");
  const paths = (p.image_urls || []).filter(path =>
    typeof path === "string" && path.startsWith(p.company_id + "/"));
  body.replaceChildren(
    photo(p, paths[0]),
    node("h2", p.name),
    node("p", money(p.price), "price"),
    node("p", p.description || "Sin descripción.")
  );
  if (paths.length > 1) {
    let current = 0;
    const navigation = node("div", undefined, "filters");
    const previous = node("button", "Foto anterior");
    const next = node("button", "Foto siguiente");
    const counter = node("span");
    counter.setAttribute("aria-live", "polite");
    function show(index) {
      current = index;
      body.firstElementChild.replaceWith(photo(p, paths[index]));
      counter.textContent = (index + 1) + " de " + paths.length;
      previous.disabled = index === 0;
      next.disabled = index === paths.length - 1;
    }
    previous.onclick = () => show(current - 1);
    next.onclick = () => show(current + 1);
    navigation.append(previous, counter, next);
    body.firstElementChild.after(navigation);
    show(0);
  }
  body.append(node("p", "La compra externa estará disponible cuando se verifique el enlace oficial del distribuidor."));
  const store = stores.get(p.company_id);
  if (store) body.append(storeLink(store));
  $("detail").showModal();
}
function normalizeSearch(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
function render(){const q=normalizeSearch($("search").value),sort=$("sort").value,items=rows.filter(p=>normalizeSearch(p.name+" "+(p.description||"")).includes(q));if(sort!=="recent")items.sort((a,b)=>sort==="low"?a.price-b.price:b.price-a.price);$("count").textContent=items.length+" productos";$("cards").replaceChildren();for(const p of items){const a=node("article",undefined,"product"),info=node("div",undefined,"info"),b=node("button","Ver producto");b.onclick=()=>detail(p);info.append(node("h3",p.name),node("p",money(p.price),"price"),b);const s=stores.get(p.company_id);if(s)info.append(storeLink(s));a.append(photo(p),info);$("cards").append(a);}$("status").textContent=items.length?"": "No hay productos publicados que coincidan.";}async function load(){try{const {data,error}=await supabaseClient.from("products").select("id,company_id,name,description,price,image_urls,created_at").eq("status","active").order("created_at",{ascending:false}).limit(100);if(error)throw error;rows=data;const ids=[...new Set(rows.map(p=>p.company_id))];if(ids.length){const {data:ss,error:se}=await supabaseClient.from("storefronts").select("company_id,slug,title").eq("published",true).in("company_id",ids);if(!se)stores=new Map(ss.map(s=>[s.company_id,s]));}render();}catch(e){$("status").textContent="No se pudo cargar el catálogo. Intenta recargar la página.";}}$("search").oninput=render;$("sort").onchange=render;$("close").onclick=()=>$("detail").close();load();})();