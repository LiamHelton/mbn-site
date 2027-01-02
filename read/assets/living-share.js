(() => {
 'use strict';
 // Progressive enhancement: the three original artwork/video/reader links also work without JS.
 if (typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
 const dialog=document.createElement('dialog');
 dialog.className='lr-share-dialog';
 dialog.setAttribute('aria-labelledby','lr-share-heading');
 dialog.innerHTML='<div class="lr-share-head"><h2 id="lr-share-heading">Share reflection</h2><button type="button" class="lr-share-close">Close</button></div><p class="lr-share-label"></p><p class="lr-share-status" role="status" aria-live="polite"></p><img class="lr-share-preview" alt="Preview of the picture to share" hidden><div class="lr-share-actions"><button type="button" class="lr-share-native" hidden>Share file</button><a class="lr-share-action lr-share-download" href="" download hidden>Download file</a><button type="button" class="lr-share-link" hidden>Share link instead</button><button type="button" class="lr-share-copy">Copy reflection link</button></div><label for="lr-share-url">Link to this reflection</label><input class="lr-share-url" id="lr-share-url" type="url" readonly><p class="lr-share-note">The recipient can open the original reflection or watch it for free. No account or payment required.</p>';
 document.body.appendChild(dialog);
 const $=s=>dialog.querySelector(s);
 const title=$('h2'), label=$('.lr-share-label'), status=$('.lr-share-status'), preview=$('.lr-share-preview'), shareButton=$('.lr-share-native'), download=$('.lr-share-download'), linkButton=$('.lr-share-link'), copy=$('.lr-share-copy'), input=$('.lr-share-url'), close=$('.lr-share-close');
 const modes={picture:{title:'Share Picture',name:'picture',ext:'jpg',mime:'image/jpeg'},video:{title:'Share Living Reflection',name:'living-reflection',ext:'mp4',mime:'video/mp4'},wisdom:{title:'Share Picture & Wisdom',name:'picture-and-wisdom',ext:'jpg',mime:'image/jpeg'}};
 let current=null, serial=0, objectURL=null, controller=null;
 const sameOrigin=path=>{const u=new URL(path,location.origin);if(u.origin!==location.origin)throw Error('Unexpected share asset origin');return u.href;};
 const getFilename=(data,mode)=>'MBN-Wisdom-'+data.book+'-'+data.ref+'-'+modes[mode].name+'.'+modes[mode].ext;
 function canShareFile(file){try{return typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]});}catch(_){return false;}}
 function possibleFileShare(data,mode){try{return typeof File==='function'&&canShareFile(new File(['MBN'],getFilename(data,mode),{type:modes[mode].mime}));}catch(_){return false;}}
 function loadArt(src){
   return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('The original artwork could not load.'));img.src=src;});
 }
 function sizeArt(img,maxWidth,maxHeight){
   const w=img.naturalWidth,h=img.naturalHeight;
   if(!w||!h)throw Error('Artwork dimensions unavailable.');
   const scale=Math.min(maxWidth/w,maxHeight/h,1);
   return {width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale))};
 }
 function wrapText(ctx,text,maxWidth){
   const result=[];
   for(const para of text.split(/\r?\n/)){
     const words=para.trim().split(/\s+/).filter(Boolean);
     if(!words.length){result.push('');continue;}
     let line='';
     for(const word of words){
       const candidate=line?line+' '+word:word;
       if(ctx.measureText(candidate).width<=maxWidth){line=candidate;continue;}
       if(line)result.push(line);
       line='';
       if(ctx.measureText(word).width<=maxWidth){line=word;continue;}
       // Long unbroken strings must not be cut off either.
       for(const character of word){
         if(line&&ctx.measureText(line+character).width>maxWidth){result.push(line);line='';}
         line+=character;
       }
     }
     if(line)result.push(line);
   }
   return result;
 }
 function toJpeg(canvas){
   return new Promise((resolve,reject)=>{if(typeof canvas.toBlob!=='function'){reject(new Error('JPEG export is not supported here.'));return;}try{canvas.toBlob(b=>b?resolve(b):reject(new Error('JPEG export failed.')),'image/jpeg',.92);}catch(e){reject(e);}});
 }
 async function makeImage(data,mode){
   const img=await loadArt(data.art);
   const canvas=document.createElement('canvas');let ctx=canvas.getContext('2d');
   if(!ctx)throw Error('Image export is not supported here.');
   if(mode==='picture'){
     const s=sizeArt(img,1800,1800);canvas.width=s.width;canvas.height=s.height;
     ctx.fillStyle='#10131e';ctx.fillRect(0,0,s.width,s.height);ctx.drawImage(img,0,0,s.width,s.height);
   }else{
     const W=1080,P=64, usable=W-2*P, art=sizeArt(img,usable,1450);
     let fontSize=34,lineHeight=49,lines=[];
     for(;;){
       ctx.font=fontSize+'px Georgia, "Times New Roman", serif';lineHeight=Math.ceil(fontSize*1.44);lines=wrapText(ctx,data.text,usable);
       if(150+art.height+64+lines.length*lineHeight+140<=3900||fontSize<=24)break;
       fontSize-=2;
     }
     const artY=144,textY=artY+art.height+64,footerY=textY+lines.length*lineHeight+52,H=footerY+85;
     canvas.width=W;canvas.height=H;
     ctx.fillStyle='#10131e';ctx.fillRect(0,0,W,H);
     ctx.fillStyle='#e4c88d';ctx.font='600 30px system-ui, sans-serif';ctx.textAlign='center';
     ctx.fillText('MBN WISDOM',W/2,53);ctx.font='400 27px system-ui, sans-serif';ctx.fillText(data.book+' · Reflection #'+data.ref,W/2,99);
     ctx.drawImage(img,(W-art.width)/2,artY,art.width,art.height);
     ctx.strokeStyle='#665b46';ctx.beginPath();ctx.moveTo(P,artY+art.height+32);ctx.lineTo(W-P,artY+art.height+32);ctx.stroke();
     ctx.textAlign='left';ctx.fillStyle='#f5efe3';ctx.font=fontSize+'px Georgia, "Times New Roman", serif';
     lines.forEach((line,i)=>ctx.fillText(line,P,textY+i*lineHeight));
     ctx.textAlign='center';ctx.fillStyle='#e4c88d';ctx.font='600 29px system-ui, sans-serif';ctx.fillText('MBNWisdom.com · Stay Curious',W/2,footerY);
   }
   return toJpeg(canvas);
 }
 function resetFile(){
   shareButton.hidden=true;shareButton.disabled=false;download.hidden=true;download.removeAttribute('href');preview.hidden=true;preview.removeAttribute('src');
   if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}
   if(controller){controller.abort();controller=null;}
 }
 function setDirectDownload(url,name,text){download.href=url;download.download=name;download.textContent=text;download.hidden=false;}
 function setReady(blob,data,mode,token){
   if(!current||current.token!==token||!dialog.open)return;
   const name=getFilename(data,mode);
   const file=typeof File==='function'?new File([blob],name,{type:modes[mode].mime}):null;
   current.file=file;
   objectURL=URL.createObjectURL(blob);
   setDirectDownload(objectURL,name,mode==='video'?'Download video (MP4)':'Download picture (JPEG)');
   if(mode!=='video'){preview.src=objectURL;preview.hidden=false;}
   const size=blob.size>=1048576?(blob.size/1048576).toFixed(1)+' MB':Math.max(1,Math.round(blob.size/1024))+' KB';
   if(file&&canShareFile(file)){shareButton.textContent=mode==='video'?'Share video file':'Share picture file';shareButton.hidden=false;status.textContent='Ready to share · '+size+'. Choose Share to open your phone’s sharing menu.';}
   else{status.textContent='Ready · '+size+'. This browser cannot share this file directly. Download it and attach it to your message, or copy the reflection link.';}
 }
 async function prepare(data,mode,token){
   try{
     if(mode==='video'){
       // Never fetch video until the visitor explicitly chooses the film option.
       const filename=getFilename(data,mode);
       setDirectDownload(data.video,filename,'Download video (MP4)');
       if(!possibleFileShare(data,mode)){
         status.textContent='Share the exact reflection link, or download the actual MP4 video and attach it to a message. Direct video-file sharing is unavailable in this browser.';
         return;
       }
       status.textContent='Preparing the video file. Larger films may take a moment…';
       controller=typeof AbortController==='function'?new AbortController():null;
       const response=await fetch(data.video,controller?{signal:controller.signal}:undefined);
       if(!response.ok)throw Error('Video download failed.');
       const mediaType=(response.headers.get('content-type')||'').split(';')[0].trim();
       if(mediaType&&mediaType!=='video/mp4'&&mediaType!=='application/octet-stream')throw Error('Unexpected video response.');
       const blob=await response.blob();
       if(!blob.size)throw Error('Video is empty.');
       setReady(blob,data,mode,token);
     }else{
       if(mode==='picture')setDirectDownload(data.art,'MBN-Wisdom-'+data.book+'-'+data.ref+'-original.svg','Download original artwork (SVG)');
       status.textContent=mode==='wisdom'?'Preparing the artwork with the complete written reflection…':'Preparing the original artwork as a shareable JPEG…';
       const blob=await makeImage(data,mode);
       setReady(blob,data,mode,token);
     }
   }catch(e){
     if(!current||current.token!==token||!dialog.open)return;
     status.textContent=mode==='wisdom'?'This browser could not create the combined picture. Use the reflection link to share the original artwork and complete words together.':mode==='video'?'The video file could not be prepared for direct sharing. You can still use the download or share the exact reflection link.':'The JPEG could not be prepared. Download the original artwork or share the reflection link instead.';
   }
 }
 document.addEventListener('click',e=>{
   const selected=e.target.closest('a[data-lr-mode]');
   if(!selected||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   const menu=selected.closest('.lr-share-options'),mode=selected.dataset.lrMode;
   if(!menu||!modes[mode])return;
   let data;
   try{
     data={book:menu.dataset.lrBook,ref:menu.dataset.lrRef,text:menu.dataset.lrReflection,art:sameOrigin(menu.dataset.lrArt),video:sameOrigin(menu.dataset.lrVideo),link:sameOrigin(menu.dataset.lrPermalink),reader:sameOrigin(menu.dataset.lrReader)};
     dialog.showModal();
   }catch(_){return;}
   e.preventDefault();
   resetFile();const token=++serial;current={data,mode,token,origin:selected,file:null};
   title.textContent=modes[mode].title;label.textContent=data.book+' · Reflection #'+data.ref;input.value=data.link;
   linkButton.hidden=typeof navigator.share!=='function';copy.textContent='Copy reflection link';status.textContent='Preparing your selection…';close.focus();
   prepare(data,mode,token);
 });
 shareButton.addEventListener('click',()=>{
   const c=current;if(!c||!c.file||!canShareFile(c.file))return;
   // Initiate the native share synchronously during this explicit user gesture.
   shareButton.disabled=true;
   let result;
   try{result=navigator.share({files:[c.file],title:c.data.book+' · Reflection #'+c.data.ref,text:'MBN Wisdom · '+c.data.link});}
   catch(e){shareButton.disabled=false;status.textContent='Direct sharing did not open. Download the file or copy the reflection link instead.';return;}
   Promise.resolve(result).then(()=>{if(current===c)status.textContent='Sharing menu completed. You can also download a copy or share the link.';}).catch(e=>{if(current===c)status.textContent=e.name==='AbortError'?'Sharing cancelled. You can try again.':'Direct file sharing was unavailable. Download the file or copy the reflection link instead.';}).finally(()=>{if(current===c)shareButton.disabled=false;});
 });
 linkButton.addEventListener('click',()=>{
   const c=current;if(!c||typeof navigator.share!=='function')return;
   try{Promise.resolve(navigator.share({title:c.data.book+' · Reflection #'+c.data.ref,text:'A free reflection from MBN Wisdom',url:c.data.link})).catch(e=>{if(current===c)status.textContent=e.name==='AbortError'?'Sharing cancelled.':'Use Copy reflection link to send it manually.';});}
   catch(_){status.textContent='Use Copy reflection link to send it manually.';}
 });
 copy.addEventListener('click',()=>{
   const c=current;if(!c)return;
   const manual=()=>{if(current!==c)return;input.focus();input.select();status.textContent='Select and copy the highlighted link, then paste it into your message.';};
   if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
     try{Promise.resolve(navigator.clipboard.writeText(c.data.link)).then(()=>{if(current===c){copy.textContent='Link copied';status.textContent='Reflection link copied. Paste it into a message.';}}).catch(manual);}catch(_){manual();}
   }else manual();
 });
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{const last=current;current=null;serial++;resetFile();if(last&&last.origin.isConnected)last.origin.focus({preventScroll:true});});
})();
