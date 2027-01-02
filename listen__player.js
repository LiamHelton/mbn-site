(() => {
 "use strict";
 const book=window.MBN_BOOK,tracks=book.tracks,total=book.duration_seconds;
 const $=id=>document.getElementById(id),a=$('audio'),s=$('seek'),p=$('play'),sel=$('chapter'),speed=$('rate');
 const storageKey='mbn-audio-'+book.slug+'-v1';
 const sections=tracks.flatMap((track,i)=>track.sections.map(x=>({...x,track:i,absolute:track.start_seconds+x.seconds})));
 let currentTrack=-1,pending=0,loading=true,scrubbing=false,lastSaved=-1,volumeRate=1,interacted=false;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const fmt=n=>{n=Math.max(0,Math.floor(n||0));const h=Math.floor(n/3600),m=Math.floor((n%3600)/60),sec=String(n%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+sec:m+':'+sec};
 const readSave=()=>{try{const v=JSON.parse(localStorage.getItem(storageKey)||'null');return v&&Number.isFinite(v.time)?v:null}catch{return null}};
 let saved=readSave();
 const getTime=()=>currentTrack<0?0:tracks[currentTrack].start_seconds+(loading?pending:(Number.isFinite(a.currentTime)?a.currentTime:pending));
 const lastIndex=(items,pred)=>{for(let i=items.length-1;i>=0;i--)if(pred(items[i]))return i;return -1};
 const whichSection=t=>Math.max(0,lastIndex(sections,x=>x.absolute<=t+.04));
 const save=(force=false)=>{const t=clamp(getTime(),0,total);if(!force&&Math.abs(t-lastSaved)<2)return;try{localStorage.setItem(storageKey,JSON.stringify({time:t,rate:volumeRate}));lastSaved=t}catch{ $('notice').textContent='This browser could not save your place.'; }};
 const mediaSession=(section,t)=>{if(!('mediaSession'in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:section.title,artist:'Liam Helton',album:book.title+' · MBN Wisdom',artwork:[{src:new URL(book.cover||'cover.png',location.href).href,type:book.cover?.endsWith('.svg')?'image/svg+xml':'image/png'}]});navigator.mediaSession.setPositionState({duration:total,playbackRate:volumeRate,position:clamp(t,0,total)})}catch{}};
 let lastSection=-1;
 const show=t=>{t=clamp(t,0,total);const i=whichSection(t),section=sections[i];if(!scrubbing)s.value=t;$('elapsed').textContent=fmt(t);$('remaining').textContent=fmt(total-t)+' left';$('chapter-time').textContent=fmt(t-section.absolute)+' in section';if(i!==lastSection){$('current').textContent=section.title;sel.value=String(i);if(book.reader)$('read-section').href=book.reader+'#page-'+section.page;$('prev').disabled=i===0;$('next').disabled=i>=sections.length-1;mediaSession(section,t);lastSection=i;} };
 const play=()=>{a.play().catch(e=>{if(e.name!=='AbortError')$('notice').textContent='Tap Play to start listening.';});};
 const jump=(time,autoplay=false,explicit=true)=>{
  time=clamp(Number(time)||0,0,Math.max(0,total-.1));
  let i=lastIndex(tracks,t=>t.start_seconds<=time+.01);i=Math.max(0,i);const offset=clamp(time-tracks[i].start_seconds,0,tracks[i].duration-.05);
  if(i!==currentTrack){currentTrack=i;loading=true;pending=offset;a.src='audio/'+encodeURIComponent(tracks[i].file);a.preload='metadata';a.playbackRate=volumeRate;a.load();if(autoplay)play();}
  else if(loading){pending=offset;if(autoplay)play();}
  else {a.currentTime=offset;if(autoplay&&a.paused)play();}
  show(time);if(explicit){interacted=true;save(true);$('resume-box').classList.add('hidden');}
 };
 sections.forEach((v,i)=>{let o=document.createElement('option');o.value=i;o.textContent=v.title+' · '+fmt(v.absolute);sel.append(o);});
 $('total').textContent=fmt(total);s.max=total;
 const q=new URLSearchParams(location.search),page=Number(q.get('page')),group=Number(q.get('group'));let requested=q.has('group')?sections.find(x=>x.group===group):q.has('page')?sections.slice().reverse().find(x=>x.page<=page):null;
 if(saved&&[.75,.9,1,1.15,1.25,1.5,2].includes(saved.rate)){volumeRate=saved.rate;speed.value=String(saved.rate)=== '0.75'?'.75':String(saved.rate)==='0.9'?'.9':String(saved.rate);}
 if(saved&&saved.time>0){$('resume-box').classList.remove('hidden');$('resume').textContent='Resume at '+fmt(saved.time);}

 a.addEventListener('loadedmetadata',()=>{const pos=clamp(pending,0,Math.max(0,a.duration-.05));a.currentTime=pos;a.playbackRate=volumeRate;loading=false;show(getTime());});
 a.addEventListener('timeupdate',()=>{if(!loading){if(!scrubbing)show(getTime());if(!a.paused)save();}});
 a.addEventListener('play',()=>{interacted=true;p.textContent='Ⅱ Pause';$('notice').textContent='Playing';$('resume-box').classList.add('hidden');});
 a.addEventListener('pause',()=>{p.textContent='▶ Play';if(interacted&&!loading&&!a.ended){save(true);$('notice').textContent='Paused. Your place is saved.'}});
 a.addEventListener('ended',()=>{if(currentTrack<tracks.length-1)jump(tracks[currentTrack+1].start_seconds,true);else{save(true);$('notice').textContent='You have reached the end of the audiobook.';}});
 a.addEventListener('error',()=>{$('notice').textContent='Audio could not load. Please check your connection and tap Play again.';});
 p.onclick=()=>{if(a.paused)play();else a.pause()};
 $('back').onclick=()=>jump(getTime()-15,!a.paused);$('forward').onclick=()=>jump(getTime()+15,!a.paused);
 $('prev').onclick=()=>jump(sections[Math.max(0,whichSection(getTime())-1)].absolute,!a.paused);
 $('next').onclick=()=>jump(sections[Math.min(sections.length-1,whichSection(getTime())+1)].absolute,!a.paused);
 sel.onchange=()=>jump(sections[Number(sel.value)].absolute,!a.paused);
 s.addEventListener('input',()=>{scrubbing=true;show(Number(s.value));});
 s.addEventListener('change',()=>{const t=Number(s.value);scrubbing=false;jump(t,!a.paused);});
 speed.onchange=()=>{interacted=true;volumeRate=Number(speed.value);a.playbackRate=volumeRate;save(true);};
 $('resume').onclick=()=>{if(saved)jump(saved.time,true)};
 $('restart').onclick=()=>{a.pause();jump(0,false);};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&interacted&&!loading)save(true)});
 window.addEventListener('pagehide',()=>{if(interacted&&!loading)save(true)});
 if('mediaSession'in navigator){for(const [action,handler] of Object.entries({play,pause:()=>a.pause(),seekbackward:e=>jump(getTime()-(e.seekOffset||15),!a.paused),seekforward:e=>jump(getTime()+(e.seekOffset||15),!a.paused),seekto:e=>jump(e.seekTime,!a.paused),previoustrack:()=>$('prev').click(),nexttrack:()=>$('next').click()}))try{navigator.mediaSession.setActionHandler(action,handler)}catch{}}
 jump(requested?requested.absolute:saved?clamp(saved.time,0,total-.1):0,false,false);
 $('notice').textContent=requested?'Ready to listen to this chapter.':saved&&saved.time>0?'Your saved place is ready.':'Ready to listen.';
})();
