'use strict';
const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#menu');
function closeMenu(){menu.classList.remove('open');menuButton.setAttribute('aria-expanded','false');}
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open);});
menu.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){closeMenu();menuButton.focus();}});
document.addEventListener('click', event => {
  const cta = event.target.closest('a[href="#formulario"]');
  if (!cta) return;
  const target = document.querySelector('#formulario');
  if (!target) return;
  event.preventDefault();
  closeMenu();
  if (window.parent === window) {
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  } else {
    window.parent.postMessage({ type: 'fortuno:scroll', id: 'formulario', top: target.getBoundingClientRect().top + window.scrollY }, 'https://fortunogestao.com.br');
  }
  window.history.replaceState(null, '', '#formulario');
});
const config = window.FORTUNO_CONFIG || {};
const sendLeadNotification = config.sendLeadNotification !== false;
const whatsappButton = document.querySelector('.whatsapp-float');
const whatsappNumber = String(config.whatsapp || '').replace(/\D/g, '');
const leadDialog = document.querySelector('#whatsapp-dialog');
if (window.parent !== window) {
  document.documentElement.classList.add('framer-embed');
  let lastEmbedHeight = 0;
  const reportEmbedHeight = () => {
    const height = Math.ceil(Math.max(document.body.scrollHeight, document.documentElement.scrollHeight));
    if (!height || height === lastEmbedHeight) return;
    lastEmbedHeight = height;
    for (const origin of ['https://fortunogestao.com.br', 'https://www.fortunogestao.com.br']) {
      window.parent.postMessage({type: 'fortuno:height', height}, origin);
    }
  };
  new ResizeObserver(reportEmbedHeight).observe(document.body);
  window.addEventListener('load', reportEmbedHeight);
  window.addEventListener('resize', reportEmbedHeight);
  requestAnimationFrame(reportEmbedHeight);
}
whatsappButton?.addEventListener('click', () => {
  leadDialog.showModal();
  leadDialog.querySelector('[name=name]').focus();
});
leadDialog?.querySelector('.lead-dialog-close')?.addEventListener('click', () => leadDialog.close());
leadDialog?.addEventListener('click', event => {
  if (event.target === leadDialog) leadDialog.close();
});
const reviewSlides = [...document.querySelectorAll('.review-slide')];
const previousReview = document.querySelector('.carousel-prev');
const nextReview = document.querySelector('.carousel-next');
const currentReview = document.querySelector('.current-review');
let activeReview = 0;
function showReview(index) {
  if (!reviewSlides.length) return;
  activeReview = (index + reviewSlides.length) % reviewSlides.length;
  reviewSlides.forEach((slide, slideIndex) => {
    const active = slideIndex === activeReview;
    slide.hidden = !active;
    slide.classList.toggle('is-active', active);
  });
  if (currentReview) currentReview.textContent = String(activeReview + 1);
}
previousReview?.addEventListener('click', () => showReview(activeReview - 1));
nextReview?.addEventListener('click', () => showReview(activeReview + 1));
const caseSlides = [...document.querySelectorAll('#resultados .result-card')];
const casesCarousel = document.querySelector('.results-carousel');
const previousCase = document.querySelector('.cases-prev');
const nextCase = document.querySelector('.cases-next');
const currentCase = document.querySelector('.current-case');
let activeCase = 0;
function showCase(index) {
  if (!caseSlides.length) return;
  activeCase = (index + caseSlides.length) % caseSlides.length;
  caseSlides.forEach((slide, slideIndex) => {
    const active = slideIndex === activeCase;
    slide.classList.toggle('is-active', active);
    slide.setAttribute('aria-hidden', String(!active));
    slide.inert = !active;
  });
  if (currentCase) currentCase.textContent = String(activeCase + 1);
}
previousCase?.addEventListener('click', () => showCase(activeCase - 1));
nextCase?.addEventListener('click', () => showCase(activeCase + 1));
if (casesCarousel) {
  let touchStart = null;
  casesCarousel.addEventListener('touchstart', event => {
    touchStart = { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY };
  }, { passive: true });
  casesCarousel.addEventListener('touchend', event => {
    if (!touchStart) return;
    const deltaX = event.changedTouches[0].clientX - touchStart.x;
    const deltaY = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) showCase(activeCase + (deltaX < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
}
const routineSection = document.querySelector('#antes-depois');
const routineOrnament = document.querySelector('.routine-ornament');
if (routineSection && routineOrnament && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let parallaxFrame = 0;
  function updateRoutineParallax() {
    parallaxFrame = 0;
    const rect = routineSection.getBoundingClientRect();
    const distance = (window.innerHeight / 2) - (rect.top + rect.height / 2);
    const offset = Math.max(-85, Math.min(85, distance * 0.1));
    routineOrnament.style.setProperty('--parallax-y', `${offset}px`);
  }
  function requestRoutineParallax() {
    if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateRoutineParallax);
  }
  updateRoutineParallax();
  window.addEventListener('scroll', requestRoutineParallax, { passive: true });
  window.addEventListener('resize', requestRoutineParallax);
}
const numbersSection = document.querySelector('#numeros');
if (numbersSection && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const counters = [...numbersSection.querySelectorAll('.number-counter')];
  const formatNumber = new Intl.NumberFormat('pt-BR');
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    const start = performance.now();
    const duration = 1400;
    function animate(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counters.forEach(counter => {
        const value = Math.round(Number(counter.dataset.target) * eased);
        counter.textContent = `${counter.dataset.prefix || ''}${formatNumber.format(value)}${counter.dataset.suffix || ''}`;
      });
      if (progress < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }, { threshold: 0.25 });
  observer.observe(numbersSection);
}
const privacyDialog = document.querySelector('#privacy-dialog');
document.querySelectorAll('.privacy-trigger').forEach(button => button.addEventListener('click', () => {
  if (config.privacyUrl && /^https:\/\//.test(config.privacyUrl)) { window.location.assign(config.privacyUrl); return; }
  privacyDialog.showModal();
}));
document.querySelectorAll('.dialog-close,.dialog-done').forEach(button => button.addEventListener('click', () => privacyDialog.close()));
privacyDialog.addEventListener('click', e => { if(e.target===privacyDialog){const r=privacyDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)privacyDialog.close();} });
function formatPhone(value){
 const digits=value.replace(/\D/g,'').slice(0,11);
 if(digits.length>6)return `(${digits.slice(0,2)}) ${digits.slice(2,digits.length===11?7:6)}-${digits.slice(digits.length===11?7:6)}`;
 if(digits.length>2)return `(${digits.slice(0,2)}) ${digits.slice(2)}`;
 return digits.length?'('+digits:'';
}
function validateLeadField(field){
 const value=field.value.trim();
 let error='';
 if(!value)error='Preencha este campo.';
 else if(field.name==='name'&&value.length<2)error='Informe seu nome.';
 else if(field.name==='whatsapp'&&!/^[1-9]{2}(?:9\d{8}|[2-9]\d{7})$/.test(value.replace(/\D/g,'')))error='Informe um telefone com DDD e 10 ou 11 dígitos.';
 field.setAttribute('aria-invalid',String(Boolean(error)));
 document.getElementById(field.id+'-error').textContent=error;
 return !error;
}
for(const form of document.querySelectorAll('#lead-form,#popup-lead-form')){
 const name=form.querySelector('[name=name]');
 const phone=form.querySelector('[name=whatsapp]');
 const status=form.querySelector('[role=status]');
 const submit=form.querySelector('[type=submit]');
 const fields=[name,phone];
 phone.addEventListener('input',()=>{phone.value=formatPhone(phone.value)});
 fields.forEach(field=>{
   field.addEventListener('blur',()=>validateLeadField(field));
   field.addEventListener('input',()=>{
     if(field.getAttribute('aria-invalid')==='true')validateLeadField(field);
     status.textContent='';delete status.dataset.state;
   });
 });
 form.addEventListener('submit',async event=>{
   event.preventDefault();
   if(submit.disabled)return;
   if(!fields.map(validateLeadField).every(Boolean)){
     status.dataset.state='error';status.textContent='Revise os campos indicados para continuar.';
     fields.find(field=>field.getAttribute('aria-invalid')==='true').focus();return;
   }
   if(whatsappNumber.length<10){status.dataset.state='error';status.textContent='O WhatsApp da Fortuno está indisponível no momento.';status.focus();return;}
   submit.disabled=true;form.setAttribute('aria-busy','true');
   status.dataset.state='loading';status.textContent=sendLeadNotification?'Registrando seu contato…':'Preparando o WhatsApp…';
   const lead={name:name.value.trim(),whatsapp:phone.value.replace(/\D/g,''),source:form.id==='popup-lead-form'?'botao-whatsapp':'formulario'};
   try{
     if(sendLeadNotification){
       const response=await fetch(config.leadEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(lead),credentials:'omit',signal:AbortSignal.timeout(15000)});
       if(!response.ok)throw new Error('notification_failed');
       const result=await response.json();
       if(result.success!==true)throw new Error('notification_failed');
     }
     if(config.chatgptCampaign){
       if(window.parent !== window){
         for(const origin of ['https://fortunogestao.com.br','https://www.fortunogestao.com.br']){
           window.parent.postMessage({type:'fortuno:lead-created'},origin);
         }
       }else if(typeof window.oaiq === 'function'){
         window.oaiq('measure','lead_created',{type:'customer_action'});
       }
     }
     const message=config.whatsappMessage ? `${config.whatsappMessage}\n\nNome: ${lead.name}\nWhatsApp: ${phone.value.trim()}` : `Olá, Fortuno! Meu nome é ${lead.name} e meu WhatsApp é ${phone.value.trim()}. Gostaria de conversar sobre o BPO Financeiro.`;
     status.dataset.state='success';status.textContent=sendLeadNotification?'Contato registrado. Abrindo o WhatsApp para você confirmar a mensagem.':'Abrindo o WhatsApp para você confirmar a mensagem.';
     const whatsappUrl=`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
     if(document.documentElement.classList.contains('framer-embed')){
       window.parent.postMessage({type:'fortuno:open-whatsapp',url:whatsappUrl},'https://fortunogestao.com.br');
       window.parent.postMessage({type:'fortuno:open-whatsapp',url:whatsappUrl},'https://www.fortunogestao.com.br');
     }else{
       window.location.assign(whatsappUrl);
     }
   }catch(error){
     status.dataset.state='error';
     status.textContent=sendLeadNotification?(error.name==='TimeoutError'?'A solicitação demorou demais. Tente novamente.':'Não foi possível registrar o contato. Confira sua conexão e tente novamente.'):'Não foi possível abrir o WhatsApp. Tente novamente.';
     status.focus();
   }finally{submit.disabled=false;form.removeAttribute('aria-busy');}
 });
}
