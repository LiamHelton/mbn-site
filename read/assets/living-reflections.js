(() => {
 'use strict';
 if (typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
 const dialog = document.createElement('dialog');
 dialog.className = 'lr-dialog';
 dialog.setAttribute('aria-labelledby','lr-player-heading');
 dialog.innerHTML = '<div class="lr-dialog-head"><h2 id="lr-player-heading">Living reflection</h2><button type="button" class="lr-close" aria-label="Close video">Close</button></div><video controls playsinline preload="none" aria-label="Living reflection video"></video><p class="lr-fallback" role="status" hidden>Unable to play in this viewer. Open the video directly below.</p><a class="lr-direct" href="">Open video directly</a>';
 document.body.append(dialog);
 const player=dialog.querySelector('video'), title=dialog.querySelector('h2'), close=dialog.querySelector('.lr-close'), direct=dialog.querySelector('.lr-direct'), status=dialog.querySelector('.lr-fallback');
 let origin=null;
 document.addEventListener('click', e => {
   const link=e.target.closest('a[data-lr-watch]');
   if(!link || e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
   try { dialog.showModal(); } catch(_) { return; }
   e.preventDefault();
   origin=link; title.textContent=link.dataset.lrTitle; player.setAttribute('aria-label',link.dataset.lrTitle); direct.href=link.href; status.hidden=true; player.src=link.href;
   player.play().catch(()=>{});close.focus();
 });
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();status.hidden=true;if(origin&&origin.isConnected)origin.focus({preventScroll:true});origin=null;});
 player.addEventListener('error',()=>{if(dialog.open)status.hidden=false;});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause();});
 window.addEventListener('pagehide',()=>player.pause());
})();
