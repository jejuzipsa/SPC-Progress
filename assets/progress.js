"use strict";
const links=[...document.querySelectorAll(".dots a")];
const sections=[...document.querySelectorAll(".screen")];
const viewer=document.querySelector("#image-viewer");
const viewerOpen=()=>Boolean(viewer?.open);
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
let current=0,busy=false,touch=null,wheelSum=0,wheelTimer=0,wheelLatched=false;
const findIndex=hash=>sections.findIndex(s=>"#"+s.id===hash);
function active(){
 links.forEach(a=>a.getAttribute("href")==="#"+sections[current].id?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"));
}
function show(index){
 sections.forEach((s,i)=>{s.hidden=i!==index;s.inert=i!==index;if(i!==index)s.setAttribute("aria-hidden","true");else s.removeAttribute("aria-hidden")});
 current=index;sections[index].scrollTop=0;active();
}
async function fade(el,from,to,duration){
 if(reduce.matches||typeof el.animate!=="function")return;
 const animation=el.animate([{opacity:from},{opacity:to}],{duration,easing:"ease-in-out",fill:"forwards"});
 try{await animation.finished}catch(e){}finally{animation.cancel()}
}
async function go(index,focus=false){
 if(viewerOpen()||busy||index===current||index<0||index>=sections.length)return;
 busy=true;const previous=sections[current];previous.classList.add("is-changing");
 try{
  await fade(previous,1,0,240);
  show(index);
  const next=sections[current];next.classList.add("is-changing");
  await fade(next,0,1,340);
  next.classList.remove("is-changing");
  if(focus){const heading=next.querySelector("h1,h2");if(heading){heading.setAttribute("tabindex","-1");heading.focus({preventScroll:true})}}
 }finally{previous.classList.remove("is-changing");sections[current].classList.remove("is-changing");busy=false}
}
function canScroll(direction){
 const s=sections[current];return direction>0?s.scrollTop+s.clientHeight<s.scrollHeight-3:s.scrollTop>3;
}
function step(direction,focus=false){if(!canScroll(direction))void go(current+direction,focus)}
// A wheel gesture (including trackpad momentum) is consumed only once, until idle.
addEventListener("wheel",e=>{
 if(viewerOpen()||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
 clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{wheelLatched=false;wheelSum=0},220);
 if(busy||wheelLatched){e.preventDefault();wheelLatched=true;return}
 const dir=Math.sign(e.deltaY);
 if(canScroll(dir)){wheelSum=0;return}
 e.preventDefault();
 const amount=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
 wheelSum=Math.sign(wheelSum)===dir?wheelSum+amount:amount;
 if(Math.abs(wheelSum)>=38){wheelLatched=true;wheelSum=0;step(dir)}
},{passive:false});
addEventListener("touchstart",e=>{
 if(viewerOpen()||e.touches.length!==1||busy){touch=null;return}
 const p=e.touches[0];touch={x:p.clientX,y:p.clientY,section:current,top:sections[current].scrollTop,atBottom:!canScroll(1),atTop:!canScroll(-1)};
},{passive:true});
addEventListener("touchmove",e=>{
 if(viewerOpen()||e.touches.length!==1){touch=null;return}
 if(!touch||busy||!e.cancelable)return;
 const p=e.touches[0],dy=touch.y-p.clientY,dx=touch.x-p.clientX;
 // Keep the swipe under page control at a boundary; allow native scrolling and pinch zoom elsewhere.
 if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)&&(dy>0?touch.atBottom:touch.atTop))e.preventDefault();
},{passive:false});
addEventListener("touchcancel",()=>{touch=null},{passive:true});
addEventListener("touchend",e=>{
 const t=touch;touch=null;if(viewerOpen()||!t||busy||t.section!==current||e.touches.length||e.changedTouches.length!==1)return;
 const p=e.changedTouches[0],dy=t.y-p.clientY,dx=t.x-p.clientX;
 if(Math.abs(dy)<48||Math.abs(dy)<Math.abs(dx)*1.25)return;
 const dir=Math.sign(dy);
 // If the panel itself was scrollable, finish reading it before a new swipe can change pages.
 if((dir>0?t.atBottom:t.atTop)&&Math.abs(sections[current].scrollTop-t.top)<5)step(dir);
},{passive:true});
document.addEventListener("click",e=>{
 const a=e.target.closest("a[href^='#']");if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const index=findIndex(a.getAttribute("href"));if(index<0)return;e.preventDefault();void go(index,e.detail===0);
});
addEventListener("keydown",e=>{
 if(viewerOpen()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.repeat||e.target.closest?.("input,textarea,select,[contenteditable]"))return;
 const dir=({ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1})[e.key];
 if(e.key==="Home"||e.key==="End"){e.preventDefault();void go(e.key==="Home"?0:sections.length-1,true)}
 else if(dir&&!canScroll(dir)){e.preventDefault();step(dir,true)}
});
addEventListener("hashchange",()=>{const index=findIndex(location.hash);if(index>=0)void go(index)});
const initial=findIndex(location.hash);
show(initial<0?0:initial);
document.documentElement.classList.add("deck");

function initViewer(){
 if(!viewer||typeof viewer.showModal!=="function")return;
 const stage=document.querySelector("#viewer-stage"),img=document.querySelector("#viewer-image"),close=document.querySelector("#viewer-close"),title=document.querySelector("#viewer-title"),value=document.querySelector("#zoom-value"),plus=document.querySelector("#zoom-in"),minus=document.querySelector("#zoom-out"),reset=document.querySelector("#zoom-reset");
 let scale=1,x=0,y=0,w=0,h=0,trigger=null,gesture=null;
 const pointers=new Map(),clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 function draw(){
  const bx=Math.max(0,(w*scale-stage.clientWidth)/2),by=Math.max(0,(h*scale-stage.clientHeight)/2);
  x=clamp(x,-bx,bx);y=clamp(y,-by,by);
  img.style.transform="translate("+x+"px,"+y+"px) scale("+scale+")";
  value.textContent=Math.round(scale*100)+"%";plus.disabled=scale>=6;minus.disabled=scale<=1;
 }
 function fit(){
  if(!viewer.open)return;
  const ratio=img.naturalWidth&&img.naturalHeight?img.naturalWidth/img.naturalHeight:1440/830;
  w=Math.min(Math.max(1,stage.clientWidth-16),Math.max(1,stage.clientHeight-16)*ratio);h=w/ratio;
  img.style.width=w+"px";img.style.height=h+"px";draw();
 }
 function zoom(target,px=0,py=0){
  const next=clamp(target,1,6),factor=next/scale;
  x=px-(px-x)*factor;y=py-(py-y)*factor;scale=next;draw();
 }
 function clear(){scale=1;x=y=0;gesture=null;pointers.clear();draw()}
 function center(p){const r=stage.getBoundingClientRect();return {x:p.x-r.left-r.width/2,y:p.y-r.top-r.height/2}}
 function pair(){
  const [a,b]=[...pointers.values()];if(!b)return null;
  return {dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),mid:center({x:(a.x+b.x)/2,y:(a.y+b.y)/2})};
 }
 function begin(){
  const p=pair();gesture=p?{...p,scale,x,y}:null;
 }
 document.querySelectorAll("[data-preview]").forEach(a=>a.addEventListener("click",e=>{
  if(busy||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey){if(busy)e.preventDefault();return}
  e.preventDefault();trigger=a;touch=null;wheelSum=0;wheelLatched=false;
  const thumb=a.querySelector("img");title.textContent=a.getAttribute("aria-label").replace(" 이미지 확대","");img.alt=thumb.alt;
  viewer.showModal();clear();img.src=thumb.currentSrc||thumb.src;fit();close.focus();
 }));
 img.addEventListener("load",fit);
 close.addEventListener("click",()=>viewer.close());
 viewer.addEventListener("close",()=>{clear();touch=null;img.removeAttribute("src");trigger?.focus({preventScroll:true});trigger=null});
 plus.addEventListener("click",()=>zoom(scale*1.4));minus.addEventListener("click",()=>zoom(scale/1.4));reset.addEventListener("click",clear);
 stage.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"&&e.button!==0)return;
  e.preventDefault();stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});begin();
 });
 stage.addEventListener("pointermove",e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1){x+=e.clientX-old.x;y+=e.clientY-old.y;draw()}
  else if(gesture){const p=pair();if(!p)return;scale=clamp(gesture.scale*p.dist/gesture.dist,1,6);const f=scale/gesture.scale;x=p.mid.x-(gesture.mid.x-gesture.x)*f;y=p.mid.y-(gesture.mid.y-gesture.y)*f;draw()}
 });
 function end(e){pointers.delete(e.pointerId);begin()}
 stage.addEventListener("pointerup",end);stage.addEventListener("pointercancel",end);stage.addEventListener("lostpointercapture",end);
 stage.addEventListener("wheel",e=>{if(e.ctrlKey)return;e.preventDefault();const p=center({x:e.clientX,y:e.clientY});zoom(scale*Math.exp(-e.deltaY*.002),p.x,p.y)},{passive:false});
 viewer.addEventListener("keydown",e=>{if(e.key==="+"||e.key==="="){e.preventDefault();zoom(scale*1.4)}else if(e.key==="-"){e.preventDefault();zoom(scale/1.4)}else if(e.key==="0"){e.preventDefault();clear()}});
 addEventListener("resize",fit);if(typeof ResizeObserver==="function")new ResizeObserver(fit).observe(stage);
}
initViewer();

async function render(){
try{const res=await fetch("progress.json",{cache:"no-cache"});if(!res.ok)throw Error("HTTP "+res.status);const d=await res.json();if(!d.current||!Array.isArray(d.current.items))throw Error("Invalid progress");
document.querySelector("#updated").textContent=d.updated.replaceAll("-",".");document.querySelector("#current-title").textContent=d.current.title;document.querySelector("#summary").textContent=d.current.summary;document.querySelector("#version").textContent=d.version+" · 개발자 미리보기";
const items=d.current.items.map(s=>{const li=document.createElement("li");li.textContent=s;return li});document.querySelector("#items").replaceChildren(...items);
if(Array.isArray(d.roadmap)){const labels={done:"완료",active:"진행 중",planned:"예정"};const nodes=d.roadmap.map(r=>{const li=document.createElement("li"),s=Object.hasOwn(labels,r.state)?r.state:"planned";li.className="road-item "+s;const step=document.createElement("span");step.className="step";step.textContent=r.id;const body=document.createElement("div"),title=document.createElement("strong"),detail=document.createElement("p");title.textContent=r.title;detail.textContent=r.detail;body.append(title,detail);const state=document.createElement("span");state.className="road-state";state.textContent=labels[s];li.append(step,body,state);return li});document.querySelector("#roadmap-list").replaceChildren(...nodes)}
active();
}catch(e){console.warn("Using static progress fallback",e)}
}render();