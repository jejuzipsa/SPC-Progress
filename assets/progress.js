"use strict";
const links=[...document.querySelectorAll(".dots a")];
const sections=[...document.querySelectorAll(".screen")];
function active(){
 const mid=innerHeight/2;
 const best=sections.reduce((a,b)=>Math.abs(b.getBoundingClientRect().top+b.getBoundingClientRect().height/2-mid)<Math.abs(a.getBoundingClientRect().top+a.getBoundingClientRect().height/2-mid)?b:a);
 links.forEach(a=>a.getAttribute("href")==="#"+best.id?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"));
}
let pending=false;addEventListener("scroll",()=>{if(!pending){pending=true;requestAnimationFrame(()=>{active();pending=false})}},{passive:true});addEventListener("resize",active);active();
async function render(){
try{const res=await fetch("progress.json",{cache:"no-cache"});if(!res.ok)throw Error("HTTP "+res.status);const d=await res.json();if(!d.current||!Array.isArray(d.current.items))throw Error("Invalid progress");
document.querySelector("#updated").textContent=d.updated.replaceAll("-",".");document.querySelector("#current-title").textContent=d.current.title;document.querySelector("#summary").textContent=d.current.summary;document.querySelector("#version").textContent=d.version+" · 개발자 미리보기";
const items=d.current.items.map(s=>{const li=document.createElement("li");li.textContent=s;return li});document.querySelector("#items").replaceChildren(...items);
if(Array.isArray(d.roadmap)){const labels={done:"완료",active:"진행 중",planned:"예정"};const nodes=d.roadmap.map(r=>{const li=document.createElement("li"),s=Object.hasOwn(labels,r.state)?r.state:"planned";li.className="road-item "+s;const step=document.createElement("span");step.className="step";step.textContent=r.id;const body=document.createElement("div"),title=document.createElement("strong"),detail=document.createElement("p");title.textContent=r.title;detail.textContent=r.detail;body.append(title,detail);const state=document.createElement("span");state.className="road-state";state.textContent=labels[s];li.append(step,body,state);return li});document.querySelector("#roadmap-list").replaceChildren(...nodes)}
active();
}catch(e){console.warn("Using static progress fallback",e)}
}render();