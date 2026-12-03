"use strict";
const labels={verified:"초기 확인",implemented:"구현 · 검증 예정",testing:"검증/개발 중",planned:"개발 예정"};
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const state=s=>node("span","state "+(Object.hasOwn(labels,s)?s:"planned"),labels[s]||labels.planned);
const showDate=s=>s.replaceAll("-",".");
async function render(){
try{
const res=await fetch("progress.json",{cache:"no-cache"});if(!res.ok)throw Error("HTTP "+res.status);
const d=await res.json();document.querySelector("#phase").textContent=d.phase;document.querySelector("#version").textContent=d.version+" Preview";document.querySelector("#updated").textContent=showDate(d.updated);document.querySelector("#summary").textContent=d.summary;
for(const f of d.features){const card=node("article","feature");card.append(state(f.state),node("h3","",f.name),node("p","",f.detail));document.querySelector("#feature-list").append(card)}
for(const u of [...d.updates].sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id))){const outer=node("article","entry"),card=node("div","entry-inner"),meta=node("div","meta"),date=node("time","",showDate(u.date));date.dateTime=u.date;meta.append(date,node("span","",u.category),state(u.state));card.append(meta,node("h3","",u.title),node("p","",u.body));outer.append(card);document.querySelector("#update-list").append(outer)}
for(const r of d.roadmap){const card=node("article","road");card.append(state(r.state),node("h3","",r.title),node("p","",r.detail));document.querySelector("#roadmap-list").append(card)}
}catch(e){document.querySelector("#error").hidden=false;console.error("Progress load failed",e)}
}render();