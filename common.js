const $=selector=>document.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const compact=matchMedia('(max-width:760px)');
const menu=$('#menu'),nav=$('#nav'),study=$('#study'),show=$('#show');
const disclosure=$('.service-nav'),trigger=disclosure.querySelector('summary');
const phoneNav=matchMedia('(max-width:880px)');
function setMenu(on){
  menu.setAttribute('aria-expanded',String(on));
  nav.classList.toggle('open',on);
  if(!on)disclosure.open=false;
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
function closeOutside(e){
  if(!disclosure.contains(e.target))disclosure.open=false;
  if(!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false);
}
document.addEventListener('click',closeOutside);
document.addEventListener('focusin',closeOutside);
nav.addEventListener('click',e=>{
  if(e.target.closest('a'))setMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(disclosure.open){disclosure.open=false;trigger.focus();return}
    if(nav.classList.contains('open')){setMenu(false);menu.focus()}
  }
  if(e.key==='ArrowDown'&&e.target===trigger){
    e.preventDefault();disclosure.open=true;disclosure.querySelector('a').focus();
  }
});
phoneNav.addEventListener('change',()=>setMenu(false));
const form=$('form'),choice=form.elements.service;
const library=['chatgpt.com','chat.openai.com','perplexity.ai','gemini.google.com','claude.ai','copilot.microsoft.com'];
function referrerType(){
  try {
    const host=new URL(document.referrer).hostname;
    if(library.some(h=>host===h||host.endsWith('.'+h)))return 'ai';
    return host===location.hostname?'internal':'external';
  }catch {return 'unknown'}
}
// Keep customer-entered values out of analytics.
function record(event,service=''){
  window.dataLayer=window.dataLayer||[];
  window.dataLayer.push({event,page:document.body.dataset.page,service,source:referrerType()});
}
record('captix_page_view');
// A click opens WhatsApp. It does not confirm a message was sent.
function trackWhatsApp(placement){
  if (typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', 'whatsapp_click', {button_location: placement});
  } catch {
    // A tracking failure must never block the enquiry.
  }
}
document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link=>{
  const placement=link.closest('header')?'header':link.matches('.guide-chat')?'article':'contact';
  link.addEventListener('click',()=>trackWhatsApp(placement));
});
form.addEventListener('focusin',()=>record('brief_start'),{once:true});
form.addEventListener('submit',e=>{
  e.preventDefault();
  const values=new FormData(form);
  for(const key of ['person','brief']){
    const field=form.elements[key];
    if(!field.value.trim()){field.setCustomValidity('Please fill in this field.');field.reportValidity();return}
  }
  const lines=['Hi Captix, I’m '+values.get('person').trim()+'.','Service: '+choice.value,'My project: '+values.get('brief').trim()];
  const articleTitle=$('.article-page h1');
  if(articleTitle)lines.push('Guide I read: '+articleTitle.textContent);
  const message=lines.join('\n');
  trackWhatsApp('quote_form');
  window.open('https://wa.me/918754557908?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
});
form.oninput=e=>e.target.setCustomValidity('');
form.hidden=false;
document.documentElement.classList.add('js');
