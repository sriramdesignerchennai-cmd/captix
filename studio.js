const projects=JSON.parse($('#projects').textContent);
const flow=$('#panel-ai .example').innerHTML;
let caseKey='arch';
const serviceButtons=all('.selector [data-key]'),panelsByService=all('[data-slug]');
function selectService(key){suggestBrief($('#panel-'+key).dataset.service)}
function list(items){return items.map(i=>'<li>'+i+'</li>').join('')}
function artwork(el,key){
  el.dataset.key=key;
  const visual=$('#panel-'+key+' .example').firstElementChild.cloneNode(true);
  if(visual.tagName==='IMG'){visual.loading='eager';visual.sizes='(max-width:760px) 92vw, 460px'}
  el.replaceChildren(visual);
}
function selectTab(key){
  $('.mobile-select').value=key;
  serviceButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===key)));
  panelsByService.forEach(el=>el.hidden=el.dataset.slug!==key)
}
serviceButtons.forEach(b=>b.onclick=()=>selectTab(b.dataset.key));
$('.mobile-select').onchange=e=>selectTab(e.target.value);
selectTab('arch');
all('.choose').forEach(link=>link.onclick=()=>selectService(link.closest('[data-slug]').dataset.slug));
all('.see').forEach(link=>link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();openCase(link.dataset.view)
});
function openCase(key){
  caseKey=key;const project=projects[key];
  artwork($('.study-art'),key);$('#casename').textContent=project.name;
  $('.study-copy p').textContent=project.story;
  $('.study-copy ul').innerHTML=list(project.scope);
  const more=$('.concept-link');
  more.href=$('#panel-'+key+' .see').href;
  more.textContent='Explore '+project.name+' in detail';
  if(!study.open)study.showModal();
  study.scrollTop=0;
}
$('.next').onclick=()=>{const cases=Object.keys(projects);openCase(cases[(cases.indexOf(caseKey)+1)%cases.length])};
$('.case-actions a').onclick=()=>{selectService(caseKey);study.close()};
[show,study].forEach(modal=>{
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const box=modal.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  })
});
// The page scroll sets a continuous position on a circular row of real links.
const deck=$('.deck'),prints=all('.print'),dots=$('.mobile-dots'),showcase=$('#showcase');
const stage=showcase.querySelector('.showcase-stage'),label=showcase.querySelector('.under > span');
const count=prints.length,origin=2;
let currentSlide=origin,position=origin,shift=0,targetShift=0,drag=null,blockClick=0;
let travel=0,pin=0,viewH=0,raf=0,prior=0;
const wrap=x=>x-count*Math.floor(x/count);
const distance=x=>wrap(x+count/2)-count/2;
const clamp01=x=>Math.min(1,Math.max(0,x));
function markActive(index){
  const item=prints[index];
  if(currentSlide===index&&item.hasAttribute('aria-current'))return;
  currentSlide=index;
  prints.forEach((card,i)=>{
    if(i===index)card.setAttribute('aria-current','true');
    else card.removeAttribute('aria-current');
    dots.children[i].setAttribute('aria-pressed',String(i===index));
  });
  label.textContent=projects[item.dataset.case].name;
}
function scrollPosition(){
  const y=showcase.getBoundingClientRect().top;
  const from=Math.min(showcase.offsetTop,viewH*.71);
  const progress=clamp01((from-y)/Math.max(1,from-pin+travel))*(count-1);
  const whole=Math.floor(progress),f=progress-whole;
  // Drift slightly at the centre of a card and accelerate between cards.
  return origin+whole+f-Math.sin(f*Math.PI*2)*.125;
}
function paint(now){
  raf=0;
  if(reduce.matches)return;
  const dt=Math.max(1,Math.min(64,now-(prior||now-16)));
  prior=now;
  if(!drag)shift+=(targetShift-shift)*(1-Math.exp(-dt/85));
  if(Math.abs(targetShift-shift)<.001)shift=targetShift;
  const next=scrollPosition()+shift;
  if(position===next && shift===targetShift)return;
  if(!Number.isFinite(position)||drag?.horizontal)position=next;
  else position+=(next-position)*(1-Math.exp(-dt/58));
  if(Math.abs(next-position)<.0004)position=next;
  const small=compact.matches, narrow=innerWidth<=510;
  const active=wrap(Math.round(position));
  markActive(active);
  prints.forEach((item,i)=>{
    const d=distance(i-position),a=Math.abs(d),edge=Math.min(1,a),sign=Math.sign(d);
    const x=small ? d*(narrow?71:63) : 21.45*d+sign*(3.575*edge+32*Math.max(0,a-2)**2);
    const y=small?-4*edge:-1.49*a*a;
    const tilt=small?-6*Math.max(-1,Math.min(1,d)):-4.625*d;
    item.style.setProperty('--travel-x',x.toFixed(4)+'vw');
    item.style.setProperty('--travel-y',y.toFixed(4)+'vw');
    item.style.setProperty('--tilt',tilt.toFixed(3)+'deg');
    if(!small)item.style.setProperty('--panel-w',(26.5-7.15*edge).toFixed(4)+'vw');
  });
  if(position!==next||shift!==targetShift)requestPaint();
}
function requestPaint(){
  if(!raf&&!reduce.matches)raf=requestAnimationFrame(paint);
}
function centre(index){
  if(reduce.matches){
    if(compact.matches)deck.scrollTo({left:prints[index].offsetLeft+(prints[index].offsetWidth-deck.clientWidth)/2,behavior:'instant'});
    markActive(index);return;
  }
  const base=scrollPosition();
  targetShift+=distance(index-base-targetShift);
  requestPaint();
}
function measureTour(){
  showcase.classList.toggle('touring',!reduce.matches);
  if(reduce.matches){
    label.textContent='Studio concepts';
    if(!compact.matches){deck.scrollLeft=0;return}
    centre(currentSlide);
    return;
  }
  deck.scrollLeft=0;
  viewH=window.innerHeight;
  pin=Math.max(0,Math.min(viewH*.29,(viewH-stage.offsetHeight)*.42));
  travel=Math.min(880,Math.max(430,viewH*(compact.matches ? 0.64:.82)));
  showcase.style.setProperty('--pin',pin+'px');
  showcase.style.setProperty('--travel',travel+'px');
  position=NaN;requestPaint();
}
prints.forEach((el,i)=>{
  const key=el.dataset.case;
  const dot=document.createElement('button');
  dot.setAttribute('aria-label','Show '+projects[key].name);
  dot.onclick=()=>centre(i);
  dots.append(dot);
  el.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    if(e.detail&&performance.now()<blockClick)return;
    if(compact.matches&&currentSlide!==i&&e.detail)centre(i);
    else openCase(key);
  };
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible')&&compact.matches&&currentSlide!==i)centre(i)});
});
deck.addEventListener('scroll',()=>{
  if(!reduce.matches||!compact.matches)return;
  const middle=deck.scrollLeft+deck.clientWidth/2;
  const closest=prints.reduce((a,b)=>Math.abs(a.offsetLeft+a.offsetWidth/2-middle)<Math.abs(b.offsetLeft+b.offsetWidth/2-middle)?a:b);
  markActive(prints.indexOf(closest));
},{passive:true});
deck.addEventListener('pointerdown',e=>{
  if(reduce.matches||!e.isPrimary||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,initial:shift,horizontal:false};
});
deck.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.horizontal){
    if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
    if(Math.abs(dx)<=Math.abs(dy)){drag=null;return}
    drag.horizontal=true;deck.setPointerCapture(e.pointerId);
  }
  shift=targetShift=drag.initial-dx/(innerWidth*(compact.matches ? 0.67:.24));
  requestPaint();
});
function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.horizontal){
    blockClick=performance.now()+320;
    const movement=shift-drag.initial;
    const original=Math.round(scrollPosition()+drag.initial);
    const to=Math.abs(movement)>.14?original+Math.sign(movement)*Math.max(1,Math.round(Math.abs(movement))):original;
    centre(to);
  }
  drag=null;requestPaint();
}
deck.addEventListener('pointerup',release);
deck.addEventListener('pointercancel',release);
deck.addEventListener('dragstart',e=>{if(!reduce.matches)e.preventDefault()});
window.addEventListener('scroll',requestPaint,{passive:true});
let lastW=innerWidth,lastH=innerHeight;
window.addEventListener('resize',()=>{
  if(innerWidth===lastW&&compact.matches&&Math.abs(innerHeight-lastH)<125)return;
  lastW=innerWidth;lastH=innerHeight;measureTour()
});
reduce.addEventListener('change',measureTour);
window.addEventListener('pageshow',measureTour);
measureTour();
// The showreel and its scrubber use one 14-second timeline.
const cuts=[
 ['arc','Web development','<img src="arch.webp" alt=""><div class="picture"><img src="arch.webp" alt=""></div><strong>Form<br>meets<br>function.</strong>'],
 ['mobile','UI/UX design','<strong>Tap.<br>Send.<br>Done.</strong><div class="picture"><img src="app.webp" alt=""></div>'],
 ['identity','Brand identity','<div class="picture"><img src="brand.webp" alt=""></div><strong>Koru</strong>'],
 ['campaign','Video editing','<img src="fitness.webp" alt=""><strong>tempo</strong><i></i>'],
 ['social','Social media',['fitness','brand','app'].map((key,i)=>'<span class="poster"><img src="'+projects[key].image+'" alt=""><b>'+['Tempo','Koru','Folio'][i]+'</b></span>').join('')],
 ['reach','Digital marketing','<strong>Find your<br><em>audience.</em></strong><div class="network"><b>Captix</b><span></span><span></span><span></span></div>'],
 ['robot','AI automation','<strong>From message to reply.</strong>'+flow]
];
function prepareReel(){if(panels.length)return;$('#panels').innerHTML=cuts.map(([name,label,html])=>'<div aria-hidden="true" class="cut '+name+'">'+html+'</div>').join('');
panels=all('.cut');}
let panels=[];
const slider=$('#show input'),toggle=$('#run'),shutter=$('#shutter');
const limit=x=>Math.min(1,Math.max(x,0)),ease=x=>1-(1-limit(x))**3;
let playing=false,t=0,prev=-1,req=0,start=0;
function control(on){
  playing=on;cancelAnimationFrame(req);start=performance.now()-t;
  toggle.setAttribute('aria-label',on?'Pause reel':'Play reel');
  toggle.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(on?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3v18l15-9z')+'"/></svg>';
  if(on)req=requestAnimationFrame(animate)
}
function draw(){
  const duration=Number(slider.max)/cuts.length;
  const idx=Math.min(cuts.length-1,Math.floor(t/duration)),u=(t-idx*duration)/duration;
  const panel=panels[idx],part=s=>panel.querySelector(s);
  if(prev!==idx){
    panels.forEach((el,i)=>{el.style.visibility=i===idx?'visible':'hidden'});
    $('.chapter').textContent=cuts[idx][1];prev=idx;
  }
  slider.value=String(t);slider.setAttribute('aria-valuetext',cuts[idx][1]+', '+(t/1000).toFixed(1)+' seconds');
  $('#time').textContent='0:'+String(Math.floor(t/1000)).padStart(2,'0')+' / 0:14';
  if(reduce.matches&&!playing){shutter.style.transform='scaleX(0)';return}
  const intro=1-ease(u*2.7),out=limit((u-.86)/.14);
  shutter.style.transformOrigin=u<.5?'right':'left';
  shutter.style.transform='scaleX('+(u<.5?1-ease(u/.17):out*out)+')';
  switch(idx){
    case 0:part('.picture').style.transform='rotateY('+(-14+10*u)+'deg) translateX('+30*intro+'%) scale('+(1-.14*intro)+')';break;
    case 1:part('.picture').style.transform='rotate('+(-8+u*8)+'deg) translateY('+30*intro+'%)';break;
    case 2:part('.picture').style.transform='rotate('+(-10+14*u)+'deg) translateX('+(-40*intro)+'%)';break;
    case 3:part('img').style.transform='scale('+(1.24-.22*u)+') translateX('+(-7*intro)+'%)';part('i').style.transform='translateX('+(-40+40*u)+'%)';break;
    case 4:panel.querySelectorAll('.poster').forEach((el,i)=>el.style.transform='translateY('+((1-ease(2.9*u-i*.36))*110)+'%) rotateY('+(-25+u*24)+'deg) rotate('+((i-1)*6)+'deg)');break;
    case 5:panel.querySelectorAll('.network span').forEach((el,i)=>{const v=(u+i/3)%1;el.style.transform='scale('+(.25+v*.95)+')';el.style.opacity=1-v});break;
    case 6:panel.querySelectorAll('.workflow span').forEach((el,i)=>{let progress=ease(u*2.6-i*.54);el.style.transform='translateY('+((1-progress)*33)+'%)';el.style.opacity=progress});break;
  }
  if(part('strong'))part('strong').style.transform='translateY('+(intro*42)+'%)';
}
function animate(now){if(!playing)return;t=Math.max(0,now-start)%14000;draw();req=requestAnimationFrame(animate)}
function openReel(e){e.preventDefault();prepareReel();t=reduce.matches?760:0;show.showModal();control(!reduce.matches);draw()}
all('[data-reel]').forEach(btn=>btn.onclick=openReel);
show.onclose=()=>control(false);
toggle.onclick=()=>control(!playing);
slider.oninput=()=>{control(false);t=Math.min(13999,Number(slider.value));draw()};
$('#seeall').onclick=()=>{show.close();$('#work').scrollIntoView({block:'start'})};
$('.sub a').onclick=()=>show.close();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)control(false)});

// Keep suggestions editable and preserve any work a visitor has already typed.
const brief=form.elements.brief;
const addDraft=document.createElement('button');
addDraft.type='button';
addDraft.className='span draft-add';
addDraft.hidden=true;
addDraft.textContent='Add suggested details to my brief';
brief.closest('label').after(addDraft);
let suggested='',pendingDraft='';
function suggestBrief(service,draft=''){
  choice.value=service;
  pendingDraft='';
  if(!brief.value.trim()||brief.value===suggested){
    brief.value=draft;
    suggested=draft;
    brief.setCustomValidity('');
  }else if(draft&&!brief.value.includes(draft)){
    pendingDraft=draft;
  }
  addDraft.hidden=!pendingDraft;
}
addDraft.onclick=()=>{
  const updated=brief.value.trimEnd()+'\n\n'+pendingDraft;
  if(updated.length>brief.maxLength){
    brief.setCustomValidity('Please shorten your brief before adding the suggestion.');
    brief.reportValidity();
    brief.setCustomValidity('');
    return;
  }
  brief.value=updated;
  brief.setCustomValidity('');
  pendingDraft='';
  addDraft.hidden=true;
  brief.focus();
};
const plans=all('[data-plan]');
choice.addEventListener('change',()=>{
  const match=plans.find(el=>el.dataset.plan===choice.value);
  suggestBrief(choice.value,match?.dataset.draft||'');
});
plans.forEach(link=>link.addEventListener('click',()=>{
  suggestBrief(link.dataset.plan,link.dataset.draft);
  record('goal_selected',link.dataset.plan);
}));
const scopeAction=$('.scope-action');
const features=all('.scope input');
function selectedFeatures(){return features.filter(box=>box.checked).map(box=>box.value)}
function refreshScope(){
  scopeAction.textContent=selectedFeatures().length?'Request a similar quote':'Help me choose features';
}
features.forEach(box=>box.addEventListener('change',refreshScope));
refreshScope();
scopeAction.addEventListener('click',()=>{
  const selection=selectedFeatures();
  const draft=selection.length
    ? 'I’d like a quote for a website with these features:\n'+selection.map(item=>'• '+item).join('\n')
    : 'I’d like a website for my business. Can you help me choose the right features and estimate the cost?';
  suggestBrief($('#panel-arch').dataset.service,draft);
  record('sample_scope_selected',choice.value);
});
$('header .talk').addEventListener('click',()=>record('whatsapp_click'));
