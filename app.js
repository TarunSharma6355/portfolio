{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const P=[140,122,224],B=[255,150,128],Y=[255,226,150],M=[248,166,186],W=[255,255,255],UP=[108,146,232],DN=[232,120,146],G2=[126,200,168];
const N=[0,1,2,3,4,5,6,7,8],clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
// fixed pseudo-random numbers, so the mess looks the same on every visit
const R=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const accent=i=>i===4?B:P;

/* ---------- sample dashboard data ---------- */
const names=['Methanol','Benzene','Toluene','Acetone','Caustic soda','Urea','PVC','Styrene','Phenol'];
const base=[330,880,820,760,410,370,800,1040,1010],regions=['India','China','Europe','USA'],mult=[1,.92,1.14,1.05];
const end=new Date(2026,10,1),month=k=>new Date(end.getFullYear(),end.getMonth()-12+k,1);
const mon=k=>month(k).toLocaleString('en',{month:'short',year:'2-digit'});
const data=regions.map((_,r)=>names.map((_,c)=>{
  let v=base[c]*mult[r];const drift=(R(c*7+r*31)-.48)*.036,price=[],imp=[],exp=[];
  for(let k=0;k<13;k++){price.push(Math.round(v));v*=1+drift+(R(c*53+r*17+k*3)-.5)*.06;
    imp.push(Math.round(30+R(c*5+r)*60+R(k+c*9+r*4)*22));exp.push(Math.round(14+R(c*3+r*8+2)*45+R(k*2+c+r*6)*18))}
  return{price,imp,exp}}));
let region=0,span=6,pick=0,tab='market',order=N.slice(),change=[];
const signed=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1)+'%';

const clean=names.map((_,c)=>data[0][c].imp[12]);
const broken=()=>clean.map((v,c)=>[v,c===2?v+9:v,c===6?v-4:v]);
let check=broken();
const off=c=>Math.max(...check[c])-Math.min(...check[c]);

/* ---------- logo shapes, one per section ---------- */
const T=(w,ox=0)=>N.map(i=>{const u=w/5,x=i<5?i:2,y=i<5?0:i-4;return[x*u+2,y*u+2,u-5,u-5,0,accent(i)]});
const bw=[.88,.7,.8,.56,.74,.62,.84,.5,.66];
const rel=(el,host)=>{const a=el.getBoundingClientRect(),b=host.getBoundingClientRect();return[a.left-b.left,a.top-b.top,a.width,a.height]};
const shapes={
  hero:w=>[[.5,T(w)]],
  end:w=>[[.5,T(w)]],
  flow:w=>[[.8,T(w)],[.3,T(w)]],
  free:(w,h)=>{const s=N.map(i=>[i*w/9,0,w/9-6,h,0,accent(i)]);return[[.8,s],[.3,s]]},
  reports:(w,h)=>{const s=h*.23,g=h*.045,x0=(w-3*s-2*g)/2,y0=(h-3*s-2*g)/2;
    return[[.92,N.map(i=>[R(i+3)*(w-s*1.3)+s*.15,R(i*2+40)*(h-s*1.3)+s*.15,s,s*(.6+R(i)*.5),R(i+9)*90-45,accent(i)])],
           [.6,N.map(i=>[x0+i%3*(s+g),y0+(i/3|0)*(s+g),s,s,0,accent(i)])]]},
  sql:(w,h)=>[1,.65].map((k,j)=>[j?.6:.9,N.map(i=>[w*.06,h*(.07+i*.097),w*bw[i]*k,h*.066,0,accent(i)])]),
  merge:(w,h)=>{const s=Math.min(w*.075,h*.1);return[
    [.9,N.map(i=>[w*(.175+.33*(i%3))-s/2,h*.14+(i/3|0)*(s+5),s,s,0,[P,B,G2][i%3]])],
    [.58,N.map(i=>[w*.5-s*2.4+(i%3)*s*1.6,h*.5+(i/3|0)*s*1.18,s*1.5,s*1.08,0,[P,B,G2][i%3]])]]},
  recon:(w,h)=>[0,1].map(j=>[j?.6:.9,N.map(i=>[w*(.06+i*.0985),h*(j?.36:.1+R(i+21)*.5),w*.088,h*.28,0,accent(i)])]),
  bars:(w,h,el)=>{const s=N.map(c=>{const b=el.querySelector(`[data-c="${c}"] .trk`);if(!b)return[0,0,0,0,0,P];
      const[x,y,tw,th]=rel(b,el),max=Math.max(...change.map(Math.abs),1),lo=Math.min(0,...change),hi=Math.max(0,...change),k=(tw-12)/((hi-lo)||1),z=x+6-lo*k,l=Math.max(2,Math.abs(change[c])*k);
      return[change[c]<0?z-l:z,y+th/2-8,l,16,0,change[c]<0?DN:UP]});return[[.95,s],[.1,s]]},
  rows:(w,h,el)=>{const s=N.map(c=>{const t=el.rows[c];if(!t)return[0,0,0,0,0,P];const[x,y,,th]=rel(t,el);return[x+4,y+th/2-7,14,14,off(c)?45:0,off(c)?DN:UP]});return[[.95,s],[.1,s]]},
  tiles:(w,h,el)=>{const s=N.map(i=>{const[x,y,a,b]=rel(el.children[i],el);return[x,y,a,b,0,i===4?Y:W]});return[[.8,s],[.25,s]]},
  rail:(w,h)=>{const s=N.map(i=>[0,i*h/9,w,h/9-5,0,accent(i)]);return[[.85,s],[.3,s]]}
};
/* ---------- scroll-expand scene ---------- */
const ex=$('#ship'),exS=$('.exstage'),exF=$('.exframe'),zoom=$('#zoom'),boxes=$('#boxes'),depth=$$('#zoom [data-d]');
const BC=[Y,M,W,W,Y,M,M,W,P];
boxes.innerHTML=N.map(i=>{const x=683+i%3*80,y=394+(i/3|0)*42;return`<g><rect x="${x}" y="${y}" width="74" height="38" rx="2" fill="rgb(${BC[i]})"/><path d="M${x+12} ${y+7}v24m10-24v24m10-24v24m10-24v24m10-24v24m10-24v24" stroke="#2d2748" stroke-opacity=".28" stroke-width="3"/></g>`}).join('');
let mx=0,my=0,tmx=0,tmy=0,pin=[0,1],shipKeys=[];
function drawEx(p,ax,ay){
  const phone=innerWidth<=820,q=p*p*(3-2*p),x=mix(phone?12:29,0,q),y=mix(phone?25:21,0,q);
  exF.style.clipPath=`inset(${y}% ${x}% round ${mix(24,0,q)}px)`;
  const z=mix(phone?1.2:1.35,1,q);zoom.setAttribute('transform',`translate(${800*(1-z)} ${450*(1-z)}) scale(${z})`);
  depth.forEach(g=>{const d=+g.dataset.d;g.setAttribute('transform',`translate(${-ax*d*46} ${-ay*d*18+(1-q)*(.65-d)*90})`)});
}
function scene(){
  const D=pin[1]-pin[0],s=scrollY-pin[0];if(s<-innerHeight*1.2||s>D+innerHeight*1.2){layer.classList.remove('off');return}
  const still=calm.matches,p=still?1:clamp(s/(D*.72)),inf=still?0:clamp(Math.min(s,D-s)/(innerHeight*.2));
  drawEx(p,mx*inf,my*inf);
  const h=$('#exh').style,t=still?1:clamp(p/.5);h.opacity=1-t;h.transform=`translateY(${-t*120}px)`;
  $('.exhint').style.opacity=still?0:1-clamp(p/.15);
  const c=$('.excopy').style,u=still?1:clamp((p-.72)/.25);c.opacity=u;c.transform=`translateY(${(1-u)*50}px)`;
  const on=still||s>=0&&s<=D;boxes.classList.toggle('on',on);layer.classList.toggle('off',still?s>-innerHeight*.5&&s<innerHeight*.5:on);
}
function measureEx(sy,vh){
  const r=ex.getBoundingClientRect(),top=r.top+sy,h=exS.offsetHeight;pin=[top,Math.max(top+1,top+r.height-h)];
  const at=(p,base)=>{drawEx(p,0,0);const b=exS.getBoundingClientRect();return[...boxes.children].map((g,i)=>{const k=g.firstChild.getBoundingClientRect();return[k.left-b.left+b.left,k.top-b.top+base,k.width,k.height,0,BC[i]]})};
  const a=at(calm.matches?1:0,pin[0]),z=at(1,pin[1]),box=[r.left,top,r.width,h];
  shipKeys=[[pin[0]-vh*.12,a],[pin[0],a],[pin[1],z],[pin[1]+vh*.1,z]].map(([key,abs])=>({key,abs,name:'ship',box}));scene();
}
const layer=$('#cells'),els=N.map(()=>layer.appendChild(document.createElement('i')));
const cell=N.map(()=>({p:null,v:[0,0,0,0,0]}));
let keys=[],mixed=false,busy=false,ptr=null,drag=null,raf=0;

function measure(){
  const sy=scrollY,vh=innerHeight,max=document.documentElement.scrollHeight-vh;keys=[];
  $$('[data-stage]').forEach(el=>{
    const r=el.getBoundingClientRect();if(!r.width)return;
    const name=el.dataset.stage,top=r.top+sy;
    const fr=shapes[name](r.width,r.height,el);
    if(el.closest('.case'))fr.push([.36,fr.at(-1)[1]]); // hold the sorted shape while it is being read
    fr.forEach(([at,s])=>{
      const abs=s.map(q=>[q[0]+r.left,q[1]+top,...q.slice(2)]);
      let key=name==='hero'?0:name==='end'?max:top+r.height/2-at*vh;
      // on tall stages keep docked until the bottom has nearly left the screen
      if(name!=='hero'&&name!=='end'){if(at>=.8)key=Math.min(key,top-vh*.62);if(at<=.3)key=Math.max(key,top+r.height-vh*.35)}
      keys.push({key,abs,name,box:[r.left,top,r.width,r.height]});
      if(name==='hero'){keys.push({...keys.at(-1),key:Math.min(r.height*.3,vh*.25)});measureEx(sy,vh);keys.push(...shipKeys)}
    })});
  keys.forEach((k,i)=>{if(i)k.key=Math.max(k.key,keys[i-1].key+1)});
  const last=keys.at(-1);if(last&&last.key>max)last.key=max;
  for(let i=0;i<keys.length-1;i++){const a=keys[i],b=keys[i+1],lack=vh*(a.name===b.name?.3:.55)-(b.key-a.key);
    if(lack<=0||a.name==='ship'&&b.name==='ship'||a.abs===b.abs)continue;
    const lo=i?keys[i-1].key+1:a.key,hi=i<keys.length-2?keys[i+2].key-1:b.key;
    const room=Math.max(0,hi-b.key),back=Math.min(lack-Math.min(lack/2,room),Math.max(0,a.key-lo)),fwd=Math.min(lack-back,room);a.key-=back;b.key+=fwd}
  wake();
}
function targets(){
  const s=scrollY;let i=0;while(i<keys.length-2&&s>=keys[i+1].key)i++;
  const a=keys[i],b=keys[i+1];let t=clamp((s-a.key)/Math.max(1,b.key-a.key));
  const travel=a.name!==b.name;
  if(calm.matches){const k=t<.5?a:b;const f=keys.filter(q=>q.name===k.name).at(-1);return{name:k.name,box:k.box,q:f.abs}}
  const k=t<.5?a:b;
  return{name:k.name,box:k.box,still:!travel||t===0||t===1,q:N.map(n=>{
    let u=clamp(t*1.3-n*.3/8);u=u*u*u*(u*(6*u-15)+10);const f=a.abs[n],g=b.abs[n],q=[0,1,2,3,4].map(j=>mix(f[j],g[j],u));
    if(travel){const sz=Math.sin(Math.PI*u)**.7,d=13; // travel as small dots, clear of the text
      const nw=mix(q[2],Math.min(q[2],d),sz),nh=mix(q[3],Math.min(q[3],d),sz);q[0]+=(q[2]-nw)/2;q[1]+=(q[3]-nh)/2;q[2]=nw;q[3]=nh}
    return[...q,f[5].map((v,j)=>Math.round(mix(v,g[5][j],u)))]})};
}
let last=0;
function frame(now){
  const dt=busy?Math.min((now-last)/1000,.05):.016;last=now;
  raf=0;if(keys.length<2)return;
  const{name,box,q}=targets(),play=name==='hero'||name==='end';layer.classList.toggle('play',play);
  let moving=false;const far=innerHeight*1.4;
  N.forEach(i=>{
    const g=q[i].slice(),c=cell[i];
    if(play&&mixed){g[0]=box[0]+R(i+60)*(box[2]-g[2]);g[1]=box[1]+R(i+80)*(box[3]-g[3]);g[4]=R(i+5)*120-60}
    if(play&&ptr&&!drag&&!calm.matches){const dx=g[0]+g[2]/2-ptr[0],dy=g[1]+g[3]/2-ptr[1],d=Math.hypot(dx,dy)||1,f=clamp(1-d/170)*30;g[0]+=dx/d*f;g[1]+=dy/d*f;g[4]+=dx/d*f*.4}
    if(drag&&drag.i===i){g[0]=ptr[0]-g[2]/2;g[1]=ptr[1]-g[3]/2}
    if(!c.p||calm.matches||layer.classList.contains('off')){c.p=g.slice(0,5);c.v.fill(0)}
    else for(let j=0;j<5;j++){if(j===1&&Math.abs(g[1]-c.p[1])>far)c.p[1]=g[1]-Math.sign(g[1]-c.p[1])*far;
      // critically damped follow: eases in and out, never overshoots, same speed at any frame rate
      const w=2/(play?.13:.17+i*.008),x=w*dt,k=1/(1+x+.48*x*x+.235*x*x*x),d=c.p[j]-g[j],m=(c.v[j]+w*d)*dt;
      c.v[j]=(c.v[j]-w*m)*k;c.p[j]=g[j]+(d+m)*k;
      if(Math.abs(c.v[j])>.5||Math.abs(g[j]-c.p[j])>.05)moving=true}
    const e=els[i].style;e.transform=`translate3d(${c.p[0].toFixed(2)}px,${c.p[1].toFixed(2)}px,0) rotate(${c.p[4].toFixed(2)}deg)`;
    e.width=Math.max(1,c.p[2]).toFixed(2)+'px';e.height=Math.max(1,c.p[3]).toFixed(2)+'px';e.background=`rgb(${g[5]})`;e.borderRadius=clamp(Math.min(c.p[2],c.p[3])*.13,2,14)+'px';
  });
  busy=moving;if(moving)wake();
}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}

/* the small logo in the menu fills up as you move down the page */
$('#mark').innerHTML=N.map(i=>`<rect x="${(i<5?i:2)*10+.5}" y="${(i<5?0:i-4)*10+.5}" width="9" height="9" fill="${i===4?'#ff9680':'#8c7ae0'}"/>`).join('');
function mark(){const p=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*9;[...$('#mark').children].forEach((r,i)=>r.setAttribute('opacity',scrollY<20?1:mix(.22,1,clamp(p-i+.15))))}

/* ---------- parallax ---------- */
const drift=$$('.deep i'),texts=$$('.case>div'),heroCopy=$('header .copy'),heads=$$('.band:not(header)>h2,.band:not(header)>.lead');
let spots=[];
function locate(){const y=scrollY,at=e=>{const r=e.getBoundingClientRect();return[r.top+y,r.height]};
  spots=[...drift.map(e=>[e,'d',...at(e.parentNode),+e.dataset.s]),...texts.map(e=>[e,'t',...at(e.parentNode)]),...heads.map((e,i)=>{let t=0,n=e;while(n){t+=n.offsetTop;n=n.offsetParent}return[e,'h',t,e.offsetHeight]})]}
const soft=x=>x*x*(3-2*x);
function parallax(){
  if(calm.matches)return;const vh=innerHeight,wide=innerWidth>820,y=scrollY;
  if(y<vh*1.2)heroCopy.style.transform=wide?`translate3d(0,${(y*.16).toFixed(1)}px,0)`:'';
  for(const[e,k,t,h,d]of spots){const top=t-y;if(top>vh+240||top+h<-240)continue;
    if(k==='d'){const q=top-vh*.35;e.style.transform=`translate3d(${(-mx*d*90).toFixed(1)}px,${(q*d-my*d*50).toFixed(1)}px,0) rotate(${(q*d*.2).toFixed(2)}deg)`}
    else if(k==='t')e.style.transform=wide?`translate3d(0,${(clamp((top+h/2-vh/2)/vh,-1,1)*46).toFixed(1)}px,0)`:'';
    else{const u=soft(clamp((vh-top)/(vh*.38)));e.style.transform=`translate3d(0,${((1-u)*44).toFixed(1)}px,0)`;e.style.opacity=(.25+.75*u).toFixed(3)}}
}

/* ---------- mouse: a spreadsheet selection box that glides cell to cell and leaves a trail ---------- */
const cv=$('#mouse'),cx=cv.getContext('2d'),fine=matchMedia('(hover:hover) and (pointer:fine)'),G=48,trail=new Map();
let sel=null,want=null,cur=null,mraf=0,mt=0;
function sizeCv(){const d=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}
function aim(){
  want=null;if(!cur||!fine.matches||calm.matches)return;const e=document.elementFromPoint(cur[0],cur[1]);if(!e||!e.closest)return;
  if(e.closest('nav,.panel,.ex,footer,.tile,.stage,.map,.steps,.svcs,#cells'))return;
  if(!e.closest('.band'))return;const ink='84,71,156';
  const b=e.closest('a,button');
  if(b){const r=b.getBoundingClientRect();want={x:r.left-6,y:r.top-6+scrollY,w:r.width+12,h:r.height+12,ink};return}
  const gx=Math.floor(cur[0]/G),gy=Math.floor((cur[1]+scrollY)/G);want={x:gx*G,y:gy*G,w:G,h:G,ink};trail.set(gx+','+gy,{x:gx*G,y:gy*G,ink,a:1});
}
function mouse(now){
  mraf=0;const dt=Math.min(now-mt,50);mt=now;const k=1-Math.exp(-dt/70);let go=false;
  mx+=(tmx-mx)*(1-Math.exp(-dt/140));my+=(tmy-my)*(1-Math.exp(-dt/140));if(Math.abs(tmx-mx)+Math.abs(tmy-my)>.002){go=true;scene();parallax()}
  cx.clearRect(0,0,innerWidth,innerHeight);
  trail.forEach((t,id)=>{t.a-=dt/750;if(t.a<=0){trail.delete(id);return}go=true;cx.fillStyle=`rgba(${t.ink},${t.a*t.a*.17})`;cx.fillRect(t.x+1,t.y-scrollY+1,G-2,G-2)});
  if(want){if(!sel)sel={...want,a:0};for(const j of['x','y','w','h']){sel[j]+=(want[j]-sel[j])*k;if(Math.abs(want[j]-sel[j])>.2)go=true}sel.ink=want.ink}
  if(sel){const a=want?1:0;sel.a+=(a-sel.a)*k;if(Math.abs(a-sel.a)>.02)go=true;else if(!a)sel=null}
  if(sel){const y=sel.y-scrollY;cx.strokeStyle=`rgba(${sel.ink},${sel.a*.9})`;cx.lineWidth=2;cx.strokeRect(sel.x+1,y+1,sel.w-2,sel.h-2);cx.fillStyle=`rgba(${sel.ink},${sel.a})`;cx.fillRect(sel.x+sel.w-5,y+sel.h-5,7,7)}
  if(go)stir();
}
function stir(){if(!mraf){if(performance.now()-mt>100)mt=performance.now()-16;mraf=requestAnimationFrame(mouse)}}
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||calm.matches)return;cur=[e.clientX,e.clientY];tmx=e.clientX/innerWidth*2-1;tmy=e.clientY/innerHeight*2-1;aim();stir()});
document.documentElement.addEventListener('pointerleave',()=>{cur=want=null;tmx=tmy=0;stir()});

let pr=0,rest=0;
addEventListener('scroll',()=>{mark();wake();if(!pr)pr=requestAnimationFrame(()=>{pr=0;scene();parallax();if(sel||trail.size)stir()});if(cur){clearTimeout(rest);rest=setTimeout(()=>{aim();stir()},110)}},{passive:true});
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;ptr=[e.pageX,e.pageY];if(layer.classList.contains('play'))wake()});
document.addEventListener('pointerleave',()=>{ptr=null;wake()});
els.forEach((e,i)=>e.addEventListener('pointerdown',v=>{if(v.pointerType==='touch')return;v.preventDefault();ptr=[v.pageX,v.pageY];drag={i};wake()}));
['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,()=>{if(drag){drag=null;wake()}}));
$$('[data-mix]').forEach(b=>b.onclick=()=>{mixed=!mixed;$$('[data-mix]').forEach(x=>x.textContent=mixed?'Sort them back':'Shuffle the cells');wake()});

/* smooth scrolling for notched mouse wheels; trackpads and touch stay native */
let goal=null,pos=0,sraf=0,gt=0;
function glide(now){sraf=0;const dt=Math.min(now-gt,100);gt=now;if(goal===null)return;if(Math.abs(scrollY-pos)>3){goal=null;return}
  pos=mix(pos,goal,1-Math.exp(-dt/170));if(Math.abs(goal-pos)<.6)pos=goal;scrollTo({top:pos,behavior:'instant'});
  if(pos===goal){goal=null;return}sraf=requestAnimationFrame(glide)}
addEventListener('wheel',e=>{
  if($('#ask').open){goal=null;if(!e.target.closest('.askbody,.done'))e.preventDefault();return}
  if(calm.matches||e.ctrlKey||e.shiftKey||e.deltaX||e.defaultPrevented||!(e.deltaMode===1||Math.abs(e.deltaY)>=90)){goal=null;return}
  e.preventDefault();if(goal===null){goal=pos=scrollY;gt=performance.now()-16}
  goal=clamp(goal+(e.deltaMode===1?e.deltaY*34:e.deltaY),0,document.documentElement.scrollHeight-innerHeight);if(!sraf)sraf=requestAnimationFrame(glide);
},{passive:false});
addEventListener('pointerdown',()=>goal=null);addEventListener('keydown',()=>goal=null);

/* ---------- dashboard ---------- */
function market(){
  const d=data[region];change=d.map(x=>Math.round((x.price[12]/x.price[12-span]-1)*1000)/10);
  order=N.slice().sort((a,b)=>change[b]-change[a]);
  const avg=change.reduce((a,b)=>a+b)/9,hi=order[0],lo=order[8],net=d.reduce((s,x)=>s+x.imp.slice(13-span).reduce((a,b)=>a+b),0);
  $('#kpis').innerHTML=[['Average price change',signed(avg)],[`Strongest: ${names[hi]}`,signed(change[hi])],[`Weakest: ${names[lo]}`,signed(change[lo])],['Total imports',net.toLocaleString('en')+' kt']].map(k=>`<p><b>${k[1]}</b>${k[0]}</p>`).join('');
  $('#bt').textContent=`Price change over ${span} months, ${regions[region]}`;
  const f=document.activeElement?.dataset?.c;
  $('#bars').innerHTML=order.map(c=>`<button data-c="${c}" aria-pressed="${c===pick}"><span class="bn">${names[c]}</span><span class="trk"></span><span class="bv">${signed(change[c])}</span></button>`).join('');
  if(f)$(`#bars [data-c="${f}"]`)?.focus({preventScroll:true});
  $('#sql').innerHTML=`WITH p AS (
  SELECT commodity, month, price,
         LAG(price, <b>${span}</b>) OVER (PARTITION BY commodity ORDER BY month) AS old_price
  FROM monthly_prices
  WHERE region = <b>'${regions[region]}'</b>
)
SELECT commodity,
       ROUND(100 * (price - old_price) / old_price, 1) AS change_pct
FROM p
WHERE month = '2026-11-01'
ORDER BY change_pct DESC;`;
  charts();
}
function charts(){
  const d=data[region][pick],ks=Array.from({length:span+1},(_,i)=>12-span+i),H=172,L=40,Bt=24;
  $('#lt').textContent=`${names[pick]} price, USD per tonne`;$('#vt').textContent=`${names[pick]} trade volume, kt per month`;
  const draw=(svg,tip,series,kk,zero,body,text)=>{
    const w=svg.clientWidth;if(!w)return;let lo=Math.min(...series),hi=Math.max(...series);const pad=(hi-lo)*.15||10;lo=zero?0:lo-pad;hi+=pad;
    const raw=(hi-lo)/3,mag=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].map(x=>x*mag).find(x=>x>=raw);
    const y=v=>H-Bt-(v-lo)/(hi-lo)*(H-Bt-10),bw=(w-L-6)/kk.length,x=i=>L+bw*(i+.5);let g='';
    for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step)g+=`<path d="M${L} ${y(v)}H${w}" stroke="#e4dff0"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}</text>`;
    const ev=Math.ceil(56/bw);kk.forEach((k,i)=>{if((kk.length-1-i)%ev===0)g+=`<text x="${x(i)}" y="${H-5}" text-anchor="middle">${i===kk.length-1&&x(i)+22>w?'':mon(k)}</text>`});
    svg.innerHTML=g+body(x,y,bw)+`<path class="cur" stroke="#2d2748" stroke-dasharray="3 3"/>`;
    const cur=svg.querySelector('.cur');
    svg.onpointermove=svg.onpointerdown=e=>{const i=clamp(Math.floor((e.clientX-svg.getBoundingClientRect().left-L)/bw),0,kk.length-1);cur.setAttribute('d',`M${x(i)} 8V${H-Bt}`);tip.hidden=false;tip.textContent=text(kk[i]);tip.style.left=clamp(x(i)+10,0,w-tip.offsetWidth)+'px'};
    svg.onpointerleave=()=>{cur.setAttribute('d','');tip.hidden=true};
  };
  draw($('#line'),$('#tip1'),ks.map(k=>d.price[k]),ks,false,(x,y)=>`<path d="M${ks.map((k,i)=>x(i)+' '+y(d.price[k])).join('L')}" fill="none" stroke="#5f7fe0" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x(span)}" cy="${y(d.price[12])}" r="5" fill="#5f7fe0" stroke="#fff" stroke-width="2"/>`,k=>`${mon(k)}\n$${d.price[k]}`);
  const kv=ks.slice(1);
  draw($('#vol'),$('#tip2'),kv.flatMap(k=>[d.imp[k],d.exp[k]]),kv,true,(x,y,b)=>{const t=Math.min(16,b*.36);return kv.map((k,i)=>[[d.imp[k],'#8c7ae0',-t-1],[d.exp[k],'#d97643',1]].map(([v,c,o])=>`<path d="M${x(i)+o} ${y(0)}V${y(v)+3}q0-3 3-3h${t-6}q3 0 3 3V${y(0)}z" fill="${c}"/>`).join('')).join('')},k=>`${mon(k)}\nImport ${d.imp[k]} kt\nExport ${d.exp[k]} kt`);
  $('#line').setAttribute('aria-label',`${names[pick]} price moved from $${d.price[12-span]} to $${d.price[12]} over ${span} months`);
  $('#vol').setAttribute('aria-label',`${names[pick]}: latest month import ${d.imp[12]} kt, export ${d.exp[12]} kt`);
}
function status(){
  const bad=N.filter(off).length;$('#cs').textContent=bad?`${bad} of 9 rows do not match`:'All 9 rows match';
  N.forEach(c=>{const r=$('#rows').rows[c],o=off(c);r.cells[4].textContent=o?`Off by ${+o.toFixed(2)}`:'Match';r.querySelectorAll('input').forEach((x,j)=>x.classList.toggle('bad',!!o&&(j?check[c][j]!==check[c][0]:check[c][1]===check[c][2])))});measure();
}
function table(){
  $('#rows').innerHTML=N.map(c=>`<tr><td>${names[c]}</td>${['ERP','Web','Feed'].map((s,j)=>`<td><input id="v${c}${j}" data-r="${c}" data-j="${j}" inputmode="decimal" aria-label="${names[c]}, ${s}" value="${check[c][j]}"></td>`).join('')}<td></td></tr>`).join('');status();
}
$('#rows').oninput=e=>{const{r,j}=e.target.dataset;check[r][j]=+e.target.value||0;status()};
$('#fix').onclick=()=>{check=check.map(r=>[r[0],r[0],r[0]]);table()};
$('#brk').onclick=()=>{check=broken();table()};
$('#bars').onclick=e=>{const b=e.target.closest('button');if(b){pick=+b.dataset.c;$$('#bars button').forEach(x=>x.setAttribute('aria-pressed',x===b));charts()}};
$('#region').onchange=e=>{region=e.target.selectedIndex;market();measure()};
$$('[data-n]').forEach(b=>b.onclick=()=>{span=+b.dataset.n;$$('[data-n]').forEach(x=>x.setAttribute('aria-pressed',x===b));market();measure()});
$$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;$$('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#market').hidden=tab!=='market';$('#check').hidden=tab!=='check';$('.filters').hidden=tab!=='market';if(tab==='market')market();measure()});

/* ---------- changing word in the headline ---------- */
const word=$('#word'),words=['decisions','dashboards','clear reports','answers'];let wi=0,hold=false;
const letters=w=>[...w].map((c,i)=>`<i style="--i:${i}">${c===' '?'&nbsp;':c}</i>`).join('');
function nextWord(){
  if(hold||calm.matches||document.hidden||scrollY>innerHeight*.8)return;
  const a=word.firstElementChild;a.innerHTML=letters(words[wi]);a.className='out';wi=(wi+1)%words.length;
  setTimeout(()=>{a.className='';a.innerHTML=letters(words[wi])},300);
}
word.onpointerenter=()=>hold=true;word.onpointerleave=()=>hold=false;
setInterval(nextWord,2600);

/* ---------- data-to-dashboard map ---------- */
const map=$('.map'),wires=$('#wires'),hub=$('.hub'),steps=$$('.steps li');
function wire(){
  const m=map.getBoundingClientRect(),h=hub.getBoundingClientRect(),wide=innerWidth>900,hx=h.left-m.left,hy=h.top-m.top,r=h.width/2;
  const ds=[...$$('.in .node').map((n,i)=>{const b=n.getBoundingClientRect(),x=b.left-m.left,y=b.top-m.top;
      if(wide){const x0=x+b.width,y0=y+b.height/2,x1=hx,y1=hy+r,k=(x1-x0)/2;return`M${x0} ${y0}C${x0+k} ${y0} ${x1-k} ${y1} ${x1} ${y1}`}
      const x0=x+b.width/2,y0=y+b.height,x1=hx+r,y1=hy,k=(y1-y0)/2;return`M${x0} ${y0}C${x0} ${y0+k} ${x1} ${y1-k} ${x1} ${y1}`}),
    ...$$('.out .node').map(n=>{const b=n.getBoundingClientRect(),x=b.left-m.left,y=b.top-m.top;
      if(wide){const x0=hx+2*r,y0=hy+r,x1=x,y1=y+b.height/2,k=(x1-x0)/2;return`M${x0} ${y0}C${x0+k} ${y0} ${x1-k} ${y1} ${x1} ${y1}`}
      const x0=hx+r,y0=hy+2*r,x1=x+b.width/2,y1=y,k=(y1-y0)/2;return`M${x0} ${y0}C${x0} ${y0+k} ${x1} ${y1-k} ${x1} ${y1}`})];
  if(wires.childElementCount!==12)wires.innerHTML=ds.map(()=>'<path/>').join('')+ds.map((_,i)=>`<path class="pulse${i>2?' go':''}" pathLength="100" style="--d:${[0,.35,.7,2.2,2.5,2.8][i]}s"/>`).join('');
  ds.forEach((d,i)=>{wires.children[i].setAttribute('d',d);wires.children[i+6].setAttribute('d',d)});
}
let step=0,seen=false;
new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;$('#flow').classList.toggle('run',seen&&!calm.matches)}).observe($('#flow'));
setInterval(()=>{if(!seen||calm.matches||document.hidden)return;step=(step+1)%4;steps.forEach((s,i)=>s.classList.toggle('now',i===step));$('#hubstep').textContent=steps[step].querySelector('b').textContent},2200);

/* ---------- freelance picker ---------- */
$$('.svc').forEach(b=>b.onclick=()=>{
  b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
  const p=$$('.svc[aria-pressed=true]').map(x=>x.dataset.svc);
  $('#picked').textContent=p.length?'You picked: '+p.join(', ')+'.':'Nothing picked yet. You can also just write to me.';
});

/* ---------- project form ---------- */
const MAIL='tarunsharma97662@gmail.com',ask=$('#ask'),form=$('#askf'),done=$('#askd'),send=$('#asks');
const rules={
  'q-name':v=>v.trim()?'':'Please enter your name.',
  'q-email':v=>!v.trim()?'Please enter your email so I can reply.':/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())?'':'This email looks incomplete. Example: you@company.com',
  'q-phone':v=>!v.trim()||v.replace(/\D/g,'').length>=7&&/^[+\d\s().-]+$/.test(v.trim())?'':'Please enter the full number with its country code.',
  'q-msg':v=>v.trim().length>=20?'':'Please add a little more detail, at least 20 characters.'};
/* ----- thank-you email sent to the visitor: edit the words here ----- */
const thanks=(name,services,timeline)=>`Hi ${name},

Thank you for telling me about your project. Your message has reached me, and I will read it and reply to this email address.

What you asked for: ${services}${timeline?'\nWhen you need it: '+timeline:''}

To help us start faster, you can keep these ready:
1. A small sample of your data, with private details removed
2. The report you use today, if you have one
3. The main questions the new report should answer

If anything is urgent, call me on +91 72909 16610.

Regards,
Tarun Sharma
Data Analyst: Power BI, SQL, Excel
linkedin.com/in/tarun-sharma-564562239`;
const test=id=>{const e=$('#'+id),m=rules[id](e.value);$('#'+id+'-e').textContent=m;e.setAttribute('aria-invalid',!!m);return!m};
Object.keys(rules).forEach(id=>{const e=$('#'+id);e.onblur=()=>{if(e.value)test(id)};e.oninput=()=>{if(e.getAttribute('aria-invalid')==='true')test(id)}});
function openAsk(){
  $$('#ask [name=service]').forEach(c=>{const b=$(`.svc[data-svc="${c.value}"]`);if(b)c.checked=b.getAttribute('aria-pressed')==='true'});
  form.hidden=false;done.hidden=true;ask.showModal();$('#q-name').focus({preventScroll:true});
}
const closeAsk=()=>{ask.classList.add('bye');setTimeout(()=>{ask.classList.remove('bye');ask.close()},calm.matches?0:200)};
$('#hire').onclick=openAsk;$('#askx').onclick=$('#askc').onclick=closeAsk;
ask.addEventListener('cancel',e=>{e.preventDefault();closeAsk()});
let downOut=false;ask.onpointerdown=e=>downOut=e.target===ask;ask.onclick=e=>{if(e.target===ask&&downOut)closeAsk()};
$('#askb').onclick=()=>{done.hidden=true;form.hidden=false;$('#q-msg').focus()};
// keep the services in the popup and on the page the same
$$('#ask [name=service]').forEach(c=>c.onchange=()=>{const b=$(`.svc[data-svc="${c.value}"]`);if(b&&(b.getAttribute('aria-pressed')==='true')!==c.checked)b.click()});
function finish(title,text,edit){form.hidden=true;done.hidden=false;$('#askt').textContent=title;$('#askm').textContent=text;$('#askb').hidden=!edit;done.querySelector('svg').style.display=edit?'none':'';$('#askt').focus()}
form.onsubmit=e=>{
  e.preventDefault();const bad=Object.keys(rules).filter(id=>!test(id));if(bad.length){$('#'+bad[0]).focus();return}
  if(form._honey.value)return;
  const v=n=>form[n].value.trim(),services=$$('#ask [name=service]:checked').map(c=>c.value).join(', ')||'Not chosen';
  const subject='New project enquiry from '+v('name')+(v('company')?', '+v('company'):'');
  const info={Name:v('name'),Email:v('email'),Company:v('company'),Phone:v('phone'),Services:services,Timeline:v('timeline'),Budget:v('budget'),Details:v('details')};
  Object.keys(info).forEach(k=>{if(!info[k])delete info[k]});
  const byApp=()=>{location.href='mailto:'+MAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(Object.entries(info).map(([k,t])=>k==='Details'?'\nProject details:\n'+t:k+': '+t).join('\n'))};
  // on this computer (not online yet) nothing is sent to the form service: the visitor's email app opens instead
  const online=location.protocol==='https:';
  if(!online){byApp();finish('One more step','Your email app should open with the message ready. Press send there. If nothing opened, write to '+MAIL+'.',true);return}
  // A normal form post, because the service sends the thank-you email only this way (not for background requests).
  // The visitor passes its robot check and comes back to this page with ?sent=1.
  const{Email,...rest}=info,next=new URL(location.pathname+'?sent=1',location.origin).href;
  const data={email:Email,...rest,_subject:subject,_template:'table',_next:next,_autoresponse:thanks(v('name'),services,v('timeline'))};
  try{sessionStorage.setItem('sent',JSON.stringify({name:v('name'),email:Email}))}catch(err){}
  const post=document.createElement('form');post.method='POST';post.action='https://formsubmit.co/'+MAIL;post.hidden=true;
  for(const k in data){const x=document.createElement('textarea');x.name=k;x.value=data[k];post.append(x)}
  document.body.append(post);send.disabled=true;send.textContent='Sending…';post.submit();
};

// back from the form service: show the confirmation once
const fresh=()=>{send.disabled=false;send.textContent='Send message'};
addEventListener('pageshow',e=>{if(e.persisted)fresh()});
if(new URLSearchParams(location.search).has('sent')){
  let p=null;try{p=JSON.parse(sessionStorage.getItem('sent'));sessionStorage.removeItem('sent')}catch(err){}
  history.replaceState(null,'',location.pathname);
  if(p){ask.showModal();finish('Message sent','Thank you, '+p.name+'. A thank-you email with a copy of your message is on its way to '+p.email+'. If you can’t see it, check your spam folder.',false)}
}

/* ---------- fixed pieces ---------- */
$('#tiles').innerHTML=[['powerbi','Power BI'],['dax','DAX'],['excel','Advanced Excel'],['query','Power Query'],['sql','SQL'],['macro','Excel macros'],['mysql','MySQL'],['server','SQL Server'],['python','Python']].map(t=>`<div class="tile"><svg class="ic" aria-hidden="true"><use href="#i-${t[0]}"/></svg><h3>${t[1]}</h3></div>`).join('');
function fixed(){
  const at=(e,l,t,w,h)=>{const s=e.style;s.left=l+'px';s.top=t+'px';if(w)s.width=w+'px';if(h)s.height=h+'px'};
  const q=$('#sqlstage'),w=q.clientWidth,h=q.clientHeight;q.innerHTML=N.map(()=>'<s></s>').join('');
  N.forEach(i=>at(q.children[i],w*.06,h*(.07+i*.097),w*bw[i],h*.066));
  const m=$('[data-stage=merge]'),mw=m.clientWidth,mh=m.clientHeight,s=Math.min(mw*.075,mh*.1);
  at(m.querySelector('i'),mw*.5-s*2.4-14,mh*.5-14,s*4.7+28,s*3.44+28);at(m.querySelector('em'),0,mh*.5+s*3.44+20,mw);m.querySelector('em').style.textAlign='center';
  at($('[data-stage=recon] u'),w*.06,h*.67,w*.88);
}
let rt=0;const refresh=()=>{cancelAnimationFrame(rt);rt=requestAnimationFrame(()=>{fixed();if(tab==='market')charts();sizeCv();wire();locate();measure();mark();parallax()})};
sizeCv();market();table();fixed();wire();locate();measure();mark();parallax();
const ro=new ResizeObserver(refresh);ro.observe(document.body);addEventListener('resize',refresh);document.fonts?.ready.then(refresh);calm.addEventListener('change',wake);
}
