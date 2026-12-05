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
window.SharkzenVideos=Object.freeze({parse,render});
})();