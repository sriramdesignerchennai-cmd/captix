const copier=$('.copy-link');
copier.hidden=false;
copier.addEventListener('click',async()=>{
  const link=$('link[rel=canonical]').href+'#concept';
  const status=$('.copy-status');
  try {
    await navigator.clipboard.writeText(link);
    status.textContent='Link copied';
    setTimeout(()=>status.textContent='',3000);
  }catch{
    status.textContent=link;
  }
});
const samples=all('.sample');
const sampleButtons=all('.picks button');
function viewSample(index){
  samples.forEach((el,i)=>el.hidden=i!==index);
  sampleButtons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
}
sampleButtons.forEach((el,i)=>el.onclick=()=>viewSample(i));
viewSample(0);
all('[data-goto]').forEach(btn=>btn.onclick=()=>{
  const next=btn.dataset.goto;
  all('[data-step]').forEach(el=>el.hidden=el.dataset.step!==next);
  $('[data-step="'+next+'"] button').focus({preventScroll:true});
});
const play=$('.demo-play');
if($('.duo')){
  const [raw,edited]=all('canvas').map(el=>el.getContext('2d'));
  function frame(ctx,t,cut){
    const beat=Math.min(2,Math.floor(t/2));
    const time=cut?[t*1.55,t*.8+1.25,4.7+t*.21][beat]:t;
    const shade=ctx.createLinearGradient(0,0,0,540);
    shade.addColorStop(0,'#ff7642');shade.addColorStop(.5,'#f54119');shade.addColorStop(1,'#a81101');
    ctx.fillStyle=shade;ctx.fillRect(0,0,360,540);
    ctx.save();
    ctx.translate(180,270);
    if(cut){
      ctx.rotate([-.13,.27,-.08][beat]);
      const zoom=[1.25+t*.05,1.85-.1*t,1.23][beat];ctx.scale(zoom,zoom);
    }
    ctx.translate(-180,-270);
    const vanishing=168+Math.cos(time*1.7)*55;
    const horizon=146;
    ctx.fillStyle='#ffda83';ctx.beginPath();ctx.arc(vanishing,120,79,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#243064';ctx.beginPath();ctx.moveTo(-80,150);
    for(let i=-80;i<480;i+=30)ctx.lineTo(i,132+Math.cos(i*.05)*13+Math.sin(i*.12)*4);
    ctx.lineTo(500,157);ctx.lineTo(-80,157);ctx.fill();
    ctx.beginPath();ctx.moveTo(vanishing,horizon);ctx.lineTo(424,690);ctx.lineTo(-81,690);ctx.closePath();
    ctx.fillStyle='#235add';ctx.fill();
    for(let i=-5;i<6;i++){
      ctx.beginPath();ctx.moveTo(vanishing+i*6,148);ctx.lineTo(i*240+180,700);ctx.strokeStyle='#ffeacf';ctx.lineWidth=i===0?4:2;ctx.stroke();
    }
    for(let i=0;i<9;i++){
      const d=((i*.1111+time*.42)%1)**3;
      ctx.fillStyle='#f3efff';ctx.fillRect(-150,150+553*d,720,Math.max(.35,9*d));
    }
    ctx.restore();
    if(cut){
      ctx.fillStyle='#00143e38';ctx.fillRect(0,0,360,540);
      ctx.textAlign='center';ctx.fillStyle='white';ctx.font='italic 700 42px DM,Arial,sans-serif';ctx.fillText('tempo',180,72);
      ctx.font='700 78px DM,Arial,sans-serif';
      const words=[['Run','with us.'],['City','5K'],['Join the','run.']][beat];
      words.forEach((s,i)=>ctx.fillText(s,180,255+i*70,319));
      ctx.font='700 19px DM,Arial,sans-serif';ctx.fillText(['ALL PACES WELCOME','SUNDAY AT 6 AM','REGISTER TODAY'][beat],180,486);
    }
  }
  function render(t){frame(raw,t,false);frame(edited,t,true)}
  let req,start,elapsed=0;
  render(.75);
  function toggle(){
    if(req){cancelAnimationFrame(req);req=0;play.textContent='Resume';return}
    start=performance.now()-elapsed;
    play.textContent='Pause';
    function draw(now){
      elapsed=Math.max(0,now-start);
      render(Math.min(6,elapsed/1000));
      if(elapsed>=6000){elapsed=req=0;play.textContent='Replay both';return}
      req=requestAnimationFrame(draw);
    }
    req=requestAnimationFrame(draw);
  }
  play.onclick=toggle;
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&req)toggle()})
}
