(()=>{"use strict";
function parse(raw){
 let u;try{u=new URL(raw)}catch{return null}
 if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
 const h=u.hostname.toLowerCase(),p=u.pathname.split("/").filter(Boolean);let id=null,vertical=false;
 if(h==="youtu.be"&&p.length===1)id=p[0];
 if(["youtube.com","www.youtube.com","m.youtube.com"].includes(h)){
 if(p[0]==="watch"&&p.length===1)id=u.searchParams.get("v");
 if(p.length===2&&["shorts","embed"].includes(p[0])){id=p[1];vertical=p[0]==="shorts";}
 }
 if(id&&/^[A-Za-z0-9_-]{11}$/.test(id))return {provider:"youtube",id,vertical,url:"https://www.youtube.com/"+(vertical?"shorts/"+id:"watch?v="+id),embed:"https://www.youtube-nocookie.com/embed/"+id};
 if(["www.tiktok.com","tiktok.com"].includes(h)&&p.length===3&&/^@[A-Za-z0-9_.]+$/.test(p[0])&&p[1]==="video"&&/^\d{10,25}$/.test(p[2]))return {provider:"tiktok",id:p[2],vertical:true,url:"https://www.tiktok.com/"+p.join("/"),embed:"https://www.tiktok.com/player/v1/"+p[2]};
 return null;
}
function render(container,video){
 const v=parse(video.url);if(!v)return;
 const article=document.createElement("article"),title=document.createElement("h4"),play=document.createElement("button"),link=document.createElement("a");
 title.textContent=video.title;play.type="button";play.textContent="Reproducir video";link.href=v.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Abrir en "+(v.provider==="youtube"?"YouTube":"TikTok");
 article.append(title,play,link);container.append(article);
 play.onclick=()=>{const dialog=document.createElement("dialog"),close=document.createElement("button"),frame=document.createElement("iframe");close.type="button";close.textContent="Cerrar video";frame.title=video.title;frame.src=v.embed;frame.allow="fullscreen; encrypted-media; picture-in-picture";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";dialog.style.cssText="width:min(94vw,960px);max-height:95vh;padding:12px";frame.style.cssText="display:block;border:0;width:100%;height:"+(v.vertical?"min(72vh,720px)":"min(60vh,540px)");dialog.append(close,frame);document.body.append(dialog);close.onclick=()=>dialog.close();dialog.addEventListener("close",()=>dialog.remove(),{once:true});dialog.showModal();};
}
const cleanups=new WeakMap();
function clear(root){cleanups.get(root)?.();cleanups.delete(root);root.replaceChildren();}
function gallery(root,videos){
 clear(root);
 const items=videos.filter(v=>parse(v.url));if(!items.length)return;
 const wrap=document.createElement("section"),stage=document.createElement("div"),rail=document.createElement("div"),heading=document.createElement("h3"),external=document.createElement("a"),controls=document.createElement("div");
 wrap.className="sz-video-gallery";stage.className="sz-video-stage";rail.className="sz-video-rail";controls.className="sz-video-controls";
 external.target="_blank";external.rel="noopener noreferrer";
 const prev=document.createElement("button"),next=document.createElement("button"),expand=document.createElement("button");
 for(const b of [prev,next,expand])b.type="button";
 prev.textContent="‹";prev.setAttribute("aria-label","Video anterior");next.textContent="›";next.setAttribute("aria-label","Video siguiente");expand.textContent="Ampliar";
 controls.append(prev,expand,next);wrap.append(heading,stage,controls,rail,external);root.append(wrap);
 let current=0,activeDialog=null;const tabs=[];
 cleanups.set(root,()=>{stage.replaceChildren();if(document.fullscreenElement===wrap)document.exitFullscreen?.().catch(()=>{});if(activeDialog){activeDialog.remove();activeDialog=null;}wrap.remove();});
 function select(i){current=(i+items.length)%items.length;const item=items[current],v=parse(item.url);heading.textContent=item.title+" · "+(current+1)+"/"+items.length;const f=document.createElement("iframe");f.title=item.title;f.src=v.embed;f.allow="fullscreen; encrypted-media; picture-in-picture";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";stage.classList.toggle("vertical",v.vertical);stage.replaceChildren(f);external.href=v.url;external.textContent="Abrir en "+(v.provider==="youtube"?"YouTube":"TikTok");tabs.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===current))); }
 items.forEach((item,i)=>{const b=document.createElement("button");b.type="button";b.className="sz-video-tile";b.textContent="▶ "+item.title;b.onclick=()=>select(i);tabs.push(b);rail.append(b);});
 prev.onclick=()=>select(current-1);next.onclick=()=>select(current+1);expand.onclick=async()=>{if(activeDialog)return;if(document.fullscreenElement===wrap){await document.exitFullscreen();return;}try{if(wrap.requestFullscreen){await wrap.requestFullscreen();return}}catch{}const dlg=document.createElement("dialog"),close=document.createElement("button");close.type="button";close.textContent="Cerrar";const placeholder=document.createComment("gallery");wrap.before(placeholder);dlg.className="sz-video-expanded sz-video-full-dialog";activeDialog=dlg;dlg.append(close,wrap);document.body.append(dlg);close.onclick=()=>dlg.close();dlg.addEventListener("close",()=>{if(activeDialog!==dlg)return;activeDialog=null;placeholder.replaceWith(wrap);dlg.remove()},{once:true});dlg.showModal();};
 wrap.tabIndex=0;wrap.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();select(current-1)}else if(e.key==="ArrowRight"){e.preventDefault();select(current+1)}});prev.disabled=next.disabled=items.length<2;select(0);
}
window.SharkzenVideos=Object.freeze({parse,render,gallery,clear});
})();