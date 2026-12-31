(() => {
"use strict";
const B=window.MBN_READER_BOOK, $=id=>document.getElementById(id), key="mbn-reader-v1:"+B.id;
const size=[1.05,1.15,1.24,1.38,1.52,1.68];
let state={page:1,font:2,theme:"dark",note:"",finished:false}, storage=true;
try {const raw=localStorage.getItem(key); if(raw){const v=JSON.parse(raw);state.page=Number.isInteger(v.page)?Math.max(1,Math.min(B.pages.length,v.page)):1;state.font=Number.isInteger(v.font)?Math.max(0,Math.min(size.length-1,v.font)):2;state.theme=v.theme==="light"?"light":"dark";state.note=typeof v.note==="string"?v.note.slice(0,12000):"";state.finished=v.finished===true;}}catch(e){storage=false;}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch(e){storage=false;}$("save-description").textContent=storage?"Your place is saved on this device.":"Private browsing may prevent saving your place.";return storage;};
function preferences(){document.body.classList.toggle("light",state.theme==="light");document.documentElement.style.setProperty("--read-size",size[state.font]+"rem");$("theme").textContent=state.theme==="light"?"Dark pages":"Light pages";$("theme").setAttribute("aria-pressed",String(state.theme==="light"));$("smaller").disabled=state.font===0;$("larger").disabled=state.font===size.length-1;}
const contents=$("contents");if(matchMedia("(max-width:760px)").matches)contents.open=false;
const params=new URLSearchParams(location.search);
{const match=location.hash.match(/^#page-(\d+)$/);const n=params.has("page")?Number(params.get("page")):match?Number(match[1]):null;if(Number.isInteger(n)&&n>=1&&n<=B.pages.length){state.page=n;state.finished=false;}}
B.pages.forEach((p)=>{let button=document.createElement("button");button.type="button";button.dataset.page=p.page;const n=document.createElement("span");n.textContent=String(p.page).padStart(2,"0");const title=document.createElement("span");title.textContent=p.page===1?"Cover":p.title;button.append(n,title);button.addEventListener("click",()=>{go(p.page);if(matchMedia("(max-width:760px)").matches)contents.open=false;});$("toc").append(button);});
function render(focus=false){const p=B.pages[state.page-1], cover=p.page===1, done=state.finished&&p.page===B.pages.length, percent=done?100:Math.round((p.page-1)/B.pages.length*100);
 $("reading-page").classList.toggle("cover-page",cover);$("cover").hidden=!cover;$("page-title").hidden=cover;$("page-title").textContent=p.title;$("reading-page").setAttribute("aria-labelledby",cover?"cover-title":"page-title");$("page-index").textContent=cover?"YOUR READING JOURNEY":p.page===9?"REFLECT":p.page===10?"A MOMENT TO CARRY FORWARD":"DIGITAL EDITION · "+String(p.page).padStart(2,"0");
 $("page-body").replaceChildren();if(!cover)p.paragraphs.forEach((t,i)=>{const el=document.createElement("p");el.textContent=t;if(p.page===9&&i>0)el.className="question";$("page-body").append(el);});$("notes").hidden=p.page!==9;if(p.page===9){$("note").value=state.note;$("note-status").textContent=storage?"":"Notes cannot be saved in this browser.";}
 $("page-label").textContent="Page "+p.page+" of "+B.pages.length;$("percent").textContent=percent+"% read";$("progress").value=done?B.pages.length:p.page-1;$("foot-number").textContent=String(p.page).padStart(2,"0");
 $("prev").disabled=cover;$("next").textContent=cover?"Begin reading":p.page===B.pages.length?(done?"Completed":"Finish reading"):"Next page";$("next").disabled=done;$("finish").hidden=!done;
 $("toc").querySelectorAll("button").forEach(b=>{if(Number(b.dataset.page)===p.page)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
 save();if(focus){$("reading-page").focus({preventScroll:true});$("reading-page").scrollIntoView({block:"start",behavior:"instant"});}
}
function go(page){state.page=Math.max(1,Math.min(B.pages.length,page));state.finished=false;render(true);}
$("prev").addEventListener("click",()=>go(state.page-1));$("next").addEventListener("click",()=>{if(state.page===B.pages.length){state.finished=true;render();$("finish").scrollIntoView({block:"nearest",behavior:"instant"});}else go(state.page+1);});
$("restart").addEventListener("click",()=>go(1));$("smaller").addEventListener("click",()=>{state.font=Math.max(0,state.font-1);preferences();save();});$("larger").addEventListener("click",()=>{state.font=Math.min(size.length-1,state.font+1);preferences();save();});
$("theme").addEventListener("click",()=>{state.theme=state.theme==="light"?"dark":"light";preferences();save();});
$("note").addEventListener("input",e=>{state.note=e.target.value.slice(0,12000);$("note-status").textContent=save()?"Saved on this device.":"Could not save your note.";});
document.addEventListener("keydown",e=>{if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||["INPUT","TEXTAREA","BUTTON","SELECT","A","SUMMARY"].includes(e.target.tagName)||e.target.isContentEditable)return;if(e.key==="ArrowLeft"&&state.page>1){e.preventDefault();go(state.page-1);}if(e.key==="ArrowRight"&&state.page<B.pages.length){e.preventDefault();go(state.page+1);}});
preferences();render();
})();

