(()=>{
"use strict";
const d=document.getElementById("dashboard"),a=document.getElementById("acceso"),header=document.querySelector(".topbar"),nav=d?.querySelector(".sz-module-nav"),old=nav?.closest("details");
if(!d||!a||!header||!nav||!old)return;
function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",fn);return b}
const drawer=document.createElement("dialog");drawer.className="sz-drawer";drawer.setAttribute("aria-label","Menú de navegación");document.body.append(drawer);
const close=button("Cerrar menú",()=>drawer.close());drawer.append(close,nav);old.remove();
const home=document.createElement("section");home.className="sz-home";home.innerHTML="<h2>Tu espacio comercial</h2><p>Organiza tus ventas y oportunidades desde un solo lugar.</p>";
const quick=document.createElement("div");quick.className="sz-quick";home.append(quick);d.prepend(home);
const account=document.createElement("section");account.className="sz-account";account.hidden=true;account.innerHTML="<h2>Mi cuenta</h2>";account.append(document.getElementById("userInfo"),document.getElementById("logoutButton"));d.append(account);
const heading=d.querySelector(":scope > h2");if(heading)heading.hidden=true;const intro=d.querySelector(":scope > p");if(intro)intro.hidden=true;
const commercial=document.getElementById("commercialPanel");let current="home";
function view(key){current=key;home.hidden=key!=="home";account.hidden=key!=="account";d.classList.toggle("sz-overview",key==="home"||key==="account");if(key!=="home"&&key!=="account"){const b=[...nav.querySelectorAll("button")].find(b=>b.textContent===key);if(b&&!b.hidden)b.click();else{view("home");return;}}if(drawer.open)drawer.close();window.scrollTo(0,0);}
for(const label of ["Productos","CRM y promociones","Conversaciones","Mi tienda","Asistente IA"])quick.append(button(label,()=>view(label)));
nav.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;current=b.textContent;home.hidden=true;account.hidden=true;d.classList.remove("sz-overview");if(drawer.open)drawer.close();window.scrollTo(0,0)});
const menu=button("☰",()=>{if(!drawer.open)drawer.showModal()});menu.setAttribute("aria-label","Abrir menú");
const accountButton=button("Mi cuenta",()=>{if(d.classList.contains("hidden"))a.scrollIntoView();else view("account")});
const top=document.createElement("div");top.className="sz-shell-actions";top.append(menu,accountButton);header.append(top);
const bottom=document.createElement("nav");bottom.className="sz-bottom";bottom.setAttribute("aria-label","Accesos rápidos");bottom.append(button("Inicio",()=>view("home")),button("Mercado",()=>location.href="market.html"),button("Asistente IA",()=>view("Asistente IA")),button("Cuenta",()=>view("account")));document.body.append(bottom);
function sync(){const signed=!d.classList.contains("hidden");menu.hidden=!signed;bottom.hidden=!signed;header.classList.toggle("sz-signed",signed);accountButton.textContent=signed?"Mi cuenta":"Acceder";if(!signed&&drawer.open)drawer.close();if(signed)view("home");else{home.hidden=true;account.hidden=true;}}
let last=d.classList.contains("hidden");const observer=new MutationObserver(()=>{const now=d.classList.contains("hidden");if(now!==last){last=now;sync()}});observer.observe(d,{attributes:true,attributeFilter:["class"]});sync();
})();