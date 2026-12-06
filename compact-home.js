(()=>{
"use strict";
const access=document.getElementById("acceso"),dash=document.getElementById("dashboard"),hero=document.getElementById("inicio"),plans=document.getElementById("membresias"),nav=dash?.querySelector(".sz-module-nav");
if(!access||!dash||!hero||!plans||!nav)return;
access.parentNode.prepend(access);
const card=access.querySelector(".access-card"),login=document.getElementById("loginForm"),signup=card.querySelector("section");
const controls=document.createElement("div");controls.className="sz-access-tabs";
const modes=[["Iniciar sesión",login],["Crear cuenta",signup]].filter(x=>x[1]);
function mode(index){modes.forEach(([_,panel],i)=>{panel.hidden=i!==index;controls.children[i].setAttribute("aria-pressed",String(i===index));});}
modes.forEach(([label],i)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=()=>mode(i);controls.append(b);});
card.insertBefore(controls,login);mode(0);
document.getElementById("email").autocomplete="email";document.getElementById("password").autocomplete="current-password";
const menu=document.createElement("details");menu.className="sz-compact-menu";const summary=document.createElement("summary");summary.textContent="Secciones · Mi perfil";menu.append(summary);nav.before(menu);menu.append(nav);
nav.addEventListener("click",e=>{const b=e.target.closest("button");if(b){summary.textContent="Secciones · "+b.textContent;menu.open=false;}});
const publicTabs=document.createElement("div");publicTabs.className="sz-access-tabs";const publicPanels=[hero,plans];["Conoce SHARKZEN","Membresías"].forEach((label,i)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-expanded","false");b.onclick=()=>{const show=publicPanels[i].hidden;publicPanels.forEach((p,j)=>{p.hidden=!(show&&i===j);publicTabs.children[j].setAttribute("aria-expanded",String(!p.hidden));});};publicTabs.append(b);});access.after(publicTabs);
function sync(){const signed=!dash.classList.contains("hidden");publicTabs.hidden=signed;publicPanels.forEach(p=>p.hidden=true);for(const b of publicTabs.children)b.setAttribute("aria-expanded","false");if(signed)menu.open=false;else{mode(0);document.getElementById("password").value="";}}
new MutationObserver(sync).observe(dash,{attributes:true,attributeFilter:["class"]});sync();
document.querySelectorAll('.topbar a[href="#inicio"],.topbar a[href="#membresias"],.topbar a[href="#acceso"]').forEach(a=>a.addEventListener("click",e=>{e.preventDefault();if(!dash.classList.contains("hidden")){dash.scrollIntoView();if(a.hash==="#membresias")nav.querySelectorAll("button").forEach(b=>{if(b.textContent==="Membresía")b.click();});return;}if(a.hash==="#acceso"){access.scrollIntoView();return;}const i=a.hash==="#inicio"?0:1;if(publicPanels[i].hidden)publicTabs.children[i].click();publicPanels[i].scrollIntoView();}));
})();