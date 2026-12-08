export {};

const menu = document.querySelector<HTMLButtonElement>('#menuToggle');
const nav = document.querySelector<HTMLElement>('#siteNav');
if (menu && nav) {
  document.documentElement.classList.add('js-nav');
  const close = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Abrir menú'); };
  menu.addEventListener('click',()=>{ const open=nav.classList.toggle('open'); menu.setAttribute('aria-expanded',String(open)); menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú'); if(open)nav.querySelector<HTMLElement>('a[href]')?.focus(); });
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  document.addEventListener('keydown',e=>{
    if(!nav.classList.contains('open'))return;
    if(e.key==='Escape'){close();menu.focus();return;}
    if(e.key!=='Tab')return;
    const focusable=Array.from(nav.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')).filter(element=>!element.hasAttribute('hidden'));
    if(!focusable.length)return;
    const first=focusable[0];
    const last=focusable[focusable.length-1];
    if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus();}
  });
  document.addEventListener('click',e=>{if(e.target instanceof Node && !nav.contains(e.target) && !menu.contains(e.target)) close();});
}
const form=document.querySelector<HTMLFormElement>('#contact-form');
const status=document.querySelector<HTMLElement>('#contact-status');
if(form && status && typeof fetch==='function'){
 form.addEventListener('submit',async(event)=>{
  event.preventDefault();
  if(!form.reportValidity())return;
  const button=form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if(button?.disabled)return;
  if(button)button.disabled=true;
  status.textContent='Enviando mensaje…';status.dataset.state='pending';
  try{
   const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
   if(!response.ok)throw new Error('Error de envío');
   status.textContent='Mensaje recibido por el servicio de contacto. ¡Gracias!';status.dataset.state='success';form.reset();
  }catch{status.textContent='No se pudo confirmar el envío. Podés volver a intentarlo o utilizar el correo directo.';status.dataset.state='error';}
  finally{if(button)button.disabled=false;}
 });
}

const projectFilters=document.querySelectorAll<HTMLButtonElement>('[data-project-filter]');
const projectCards=document.querySelectorAll<HTMLElement>('[data-project-card]');
const projectFilterStatus=document.querySelector<HTMLElement>('#project-filter-status');
if(projectFilters.length && projectCards.length){
 const updateProjects=(filter:string)=>{
  let shown=0;
  projectCards.forEach(card=>{const visible=filter==='all'||card.dataset.category===filter;card.hidden=!visible;if(visible)shown+=1;});
  projectFilters.forEach(button=>{const active=button.dataset.projectFilter===filter;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});
  if(projectFilterStatus){const label=filter==='iot'?'IoT':filter==='web'?'desarrollo web':filter;projectFilterStatus.textContent=filter==='all'?`Mostrando los ${shown} proyectos.`:`Mostrando ${shown} proyecto${shown===1?'':'s'} de ${label}.`;}
 };
 projectFilters.forEach(button=>button.addEventListener('click',()=>updateProjects(button.dataset.projectFilter ?? 'all')));
}

document.querySelectorAll<HTMLElement>('[data-media-gallery]').forEach(gallery=>{
 const dialog=gallery.querySelector<HTMLDialogElement>('[data-media-lightbox]');
 const image=gallery.querySelector<HTMLImageElement>('[data-gallery-image]');
 const title=gallery.querySelector<HTMLElement>('[data-gallery-title]');
 const close=gallery.querySelector<HTMLButtonElement>('[data-gallery-close]');
 let opener:HTMLButtonElement|undefined;
 if(!dialog||!image||!title||!close)return;
 const closeDialog=()=>dialog.close();
 gallery.querySelectorAll<HTMLButtonElement>('[data-gallery-open]').forEach(button=>button.addEventListener('click',()=>{
  opener=button;image.src=button.dataset.gallerySrc ?? '';image.alt=button.dataset.galleryAlt ?? '';title.textContent=button.dataset.galleryTitle ?? '';dialog.showModal();close.focus();
 }));
 close.addEventListener('click',closeDialog);
 dialog.addEventListener('click',event=>{if(event.target===dialog)closeDialog();});
 dialog.addEventListener('close',()=>opener?.focus());
});
