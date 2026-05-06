/* ── FLOATING PARTICLES ── */
(function(){
  const cv=document.getElementById('particles');
  const cx=cv.getContext('2d');
  let W,H,pts=[];
  function resize(){W=cv.width=window.innerWidth;H=cv.height=window.innerHeight;}
  resize();window.addEventListener('resize',resize);
  const cols=['#4dd9e8','#5ce87a','#a07ed6','#e8b84d'];
  function mkPt(){return{x:Math.random()*W,y:Math.random()*H,r:Math.random()*.8+.3,vx:(Math.random()-.5)*.15,vy:(Math.random()-.5)*.15,a:Math.random(),da:Math.random()*.003+.001,col:cols[Math.floor(Math.random()*cols.length)]};}
  for(let i=0;i<55;i++)pts.push(mkPt());
  function draw(){
    cx.clearRect(0,0,W,H);
    pts.forEach(p=>{
      p.x+=p.vx;p.y+=p.vy;p.a+=p.da;
      if(p.a>1||p.a<0)p.da*=-1;
      if(p.x<0||p.x>W)p.vx*=-1;
      if(p.y<0||p.y>H)p.vy*=-1;
      cx.save();cx.globalAlpha=p.a*.25;cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.r,0,Math.PI*2);cx.fill();cx.restore();
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ── STATE ── */
let dv='0',hv='',mem=0,newN=true,ang='DEG',shft=false,op=0,sciO=false;
const $=id=>document.getElementById(id);

/* ── DISPLAY HELPERS ── */
function rnd(v,e){
  const el=$('disp');
  el.classList.remove('roll','shake','err');
  void el.offsetWidth;
  el.textContent=v;
  el.classList.toggle('err',!!e);
  el.classList.add(e?'shake':'roll');
}
function rh(v){$('hist').textContent=v;}
function flashDisplay(type){
  const o=$('flashOverlay');
  o.className='flash-overlay';
  void o.offsetWidth;
  o.classList.add(type==='err'?'err-flash':'fire');
}

/* ── SPARK BURST ── */
function burst(x,y,col){
  for(let i=0;i<10;i++){
    const s=document.createElement('div');
    s.className='spark';
    const ang2=Math.random()*Math.PI*2,dist=30+Math.random()*50;
    s.style.cssText=`left:${x}px;top:${y}px;width:${2+Math.random()*3}px;height:${2+Math.random()*3}px;background:${col};--dx:${Math.cos(ang2)*dist}px;--dy:${Math.sin(ang2)*dist}px;--dur:${.4+Math.random()*.4}s`;
    document.body.appendChild(s);
    setTimeout(()=>s.remove(),900);
  }
}

/* ── RIPPLE ── */
document.querySelectorAll('.btn').forEach(b=>{
  b.addEventListener('click',function(e){
    const d=document.createElement('div');d.className='rip';
    const r=this.getBoundingClientRect();
    d.style.left=(e.clientX-r.left)+'px';d.style.top=(e.clientY-r.top)+'px';
    const c=this.classList;
    const col=c.contains('eq')?'#4dd9e8':c.contains('cl')?'#e8607a':c.contains('tr')?'#a07ed6':c.contains('fn')?'#5ce87a':c.contains('mm')?'#e8b84d':'#4dd9e8';
    d.style.background=col+'28';
    this.appendChild(d);setTimeout(()=>d.remove(),500);
  });
});

/* ── SCI PANEL ── */
function toggleSci(){
  sciO=!sciO;
  $('sciPanel').classList.toggle('open',sciO);
  $('sciBar').classList.toggle('open',sciO);
  $('sciLbl').textContent=sciO?'CLICK TO COLLAPSE':'CLICK TO EXPAND FUNCTIONS';
}

/* ── INPUT ── */
function dig(d){
  if(newN){dv=d==='0'?'0':d;newN=false;}
  else{if(dv==='0')dv=d;else if(dv.replace(/\D/g,'').length<15)dv+=d;}
  rnd(dv);
}
function dot(){
  if(newN){dv='0.';newN=false;}else if(!dv.includes('.'))dv+='.';
  rnd(dv);
}
function sym(s){
  if(s==='±'){if(dv!=='0')dv=dv.startsWith('-')?dv.slice(1):'-'+dv;rnd(dv);return;}
  if(s==='()'){
    if(newN||dv==='0'){hv+='(';op++;rh(hv);newN=true;}
    else{hv+=dv+'×(';op++;dv='0';newN=true;rh(hv);}
    return;
  }
  if(['+','−','×','÷'].includes(s)){hv+=dv+' '+s+' ';rh(hv);newN=true;return;}
  rnd(dv);
}
function putC(c){dv=c==='pi'?fmt(Math.PI):fmt(Math.E);newN=true;rnd(dv);}

function AC(){
  const w=document.createElement('div');w.className='ac-wipe';
  $('displayBox').appendChild(w);
  setTimeout(()=>w.remove(),400);
  dv='0';hv='';newN=true;op=0;rnd('0');rh('');$('disp').classList.remove('err');
  if(shft)togShift();
}
function DEL(){
  if(newN||dv==='0')return;
  dv=dv.length>1?dv.slice(0,-1):'0';
  if(dv==='-')dv='0';rnd(dv);
}
function errD(m){flashDisplay('err');rnd(m,true);rh('');dv='0';newN=true;hv='';op=0;}

function toR(v){return ang==='DEG'?v*Math.PI/180:v;}
function frR(v){return ang==='DEG'?v*180/Math.PI:v;}

function trig(f){
  const v=parseFloat(dv);if(isNaN(v))return errD('INVALID');
  let r,l;
  if(!shft){
    if(f==='sin'){r=Math.sin(toR(v));l='sin('+v+')';}
    if(f==='cos'){r=Math.cos(toR(v));l='cos('+v+')';}
    if(f==='tan'){if(ang==='DEG'&&v%180===90)return errD('UNDEFINED');r=Math.tan(toR(v));l='tan('+v+')';}
  }else{
    if(f==='sin'){if(v<-1||v>1)return errD('DOMAIN ERR');r=frR(Math.asin(v));l='sin⁻¹('+v+')';}
    if(f==='cos'){if(v<-1||v>1)return errD('DOMAIN ERR');r=frR(Math.acos(v));l='cos⁻¹('+v+')';}
    if(f==='tan'){r=frR(Math.atan(v));l='tan⁻¹('+v+')';}
  }
  if(!isFinite(r)||isNaN(r))return errD('MATH ERR');
  dv=fmt(r);rh(l+' =');rnd(dv);newN=true;
}

function fn(f){
  const v=parseFloat(dv);if(isNaN(v))return errD('INVALID');
  let r,l;
  switch(f){
    case'log':  r=Math.log10(v);l='log('+v+')';break;
    case'ln':   r=Math.log(v);  l='ln('+v+')'; break;
    case'log2': r=Math.log2(v); l='log₂('+v+')';break;
    case'sqrt': r=Math.sqrt(v); l='√('+v+')';  break;
    case'cbrt': r=Math.cbrt(v); l='∛('+v+')';  break;
    case'fact': r=fact(v);      l=v+'!';        break;
    case'abs':  r=Math.abs(v);  l='|'+v+'|';    break;
    case'inv':  r=1/v;          l='1/'+v;       break;
    case'exp10':r=Math.pow(10,v);l='10^'+v;     break;
    case'expE': r=Math.exp(v);  l='e^'+v;       break;
    case'sinh': r=shft?Math.asinh(v):Math.sinh(v);l=(shft?'sinh⁻¹':'sinh')+'('+v+')';break;
    default:return;
  }
  if(!isFinite(r)||isNaN(r))return errD('MATH ERR');
  dv=fmt(r);rh(l+' =');rnd(dv);newN=true;
}

function fact(n){n=Math.floor(n);if(n<0)return NaN;if(n>170)return Infinity;let r=1;for(let i=2;i<=n;i++)r*=i;return r;}

function pow(t){
  const v=parseFloat(dv);if(isNaN(v))return errD('INVALID');
  if(t==='sq'){dv=fmt(v*v);newN=true;rnd(dv);}
  else if(t==='cu'){dv=fmt(v*v*v);newN=true;rnd(dv);}
  else{hv+=dv+' ^ ';rh(hv);newN=true;}
}

function calc(){
  let ex=hv+dv;
  for(let i=0;i<op;i++)ex+=')';op=0;
  if(!ex||ex==='0')return;
  rh(ex+' =');hv='';

  const eb=$('btnEq');
  const ebr=eb.getBoundingClientRect();
  burst(ebr.left+ebr.width/2,ebr.top+ebr.height/2,'#4dd9e8');
  eb.classList.remove('fired');void eb.offsetWidth;eb.classList.add('fired');

  try{
    let js=ex.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/\^/g,'**')
             .replace(/π/g,String(Math.PI)).replace(/e(?![0-9])/g,String(Math.E));
    let res=Function('"use strict";return('+js+')')();
    if(!isFinite(res))return errD('MATH ERR');
    if(isNaN(res))return errD('UNDEFINED');
    dv=fmt(res);
    flashDisplay('result');
    rnd(dv);newN=true;
  }catch(e){errD('SYNTAX ERR');}
}

function fmt(n){
  if(!isFinite(n)||isNaN(n))return'ERROR';
  if((Math.abs(n)<1e15&&Math.abs(n)>1e-10)||n===0)return String(parseFloat(n.toPrecision(12)));
  return n.toExponential(6);
}

function togAngle(){
  ang=ang==='DEG'?'RAD':'DEG';
  $('bAngle').textContent=ang;$('dispA').textContent=ang;
  $('bAngBtn').textContent=ang==='DEG'?'→RAD':'→DEG';
  $('bAngle').classList.toggle('on');
}
function togShift(){
  shft=!shft;
  $('bShift').classList.toggle('on',shft);
  $('bShiftBtn').classList.toggle('s-active',shft);
  $('bSin').textContent=shft?'SIN⁻¹':'SIN';
  $('bCos').textContent=shft?'COS⁻¹':'COS';
  $('bTan').textContent=shft?'TAN⁻¹':'TAN';
  $('bSinh').textContent=shft?'SINh⁻¹':'SINh';
}
function mS(){mem=parseFloat(dv)||0;$('memDot').classList.add('vis');}
function mR(){dv=fmt(mem);rnd(dv);newN=true;}
function mC(){mem=0;$('memDot').classList.remove('vis');}
function mP(){mem+=parseFloat(dv)||0;$('memDot').classList.add('vis');}

document.addEventListener('keydown',e=>{
  const k=e.key;
  if(k>='0'&&k<='9')dig(k);
  else if(k==='.')dot();
  else if(k==='+')sym('+');
  else if(k==='-')sym('−');
  else if(k==='*')sym('×');
  else if(k==='/'){e.preventDefault();sym('÷');}
  else if(k==='Enter'||k==='=')calc();
  else if(k==='Backspace')DEL();
  else if(k==='Escape')AC();
  else if(k==='(')sym('()');
});
