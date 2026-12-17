const $=s=>document.querySelector(s),menu=$('aside'),modal=$('dialog')
function toggleMenu(){menu.hidden=!menu.hidden}
const diggingId=0
// 프로젝트별 표지, 설명, 담당 업무 및 상세 화면
const works=[
 ['DIGGING','Location-based Music Discovery','공동 기획 · 전시 · 마케팅','Mobile App · Website',2026,digAssets.cover,'디깅 음악 발굴'],
 ['지방자취국','Local Living Service','서비스 기획 · 마케팅 전략','Housing Platform',2025,'works/local.webp','NeoBrick 주거 자취방'],
 ['Easydew','FOOH Campaign','Campaign Planning','FOOH · Storyboard',2025,'works/easy.webp','이지듀 광고 지듀-잇 지듀잇 바나나 개조 대상'],
 ['FOCUS','Interactive Workbook','Prototype · Presentation','Digital Workbook',2025,'works/focus/home.jpg','포커스 워크북 소아 리마인드미 REMIND ME']
]
const titles=works.map(w=>w[0]),images=works.map(w=>[w[5],800,1000,w[4]])
// 프로젝트별로 한 가지 강조색만 지정. null은 무채색.
const accents={DIGGING:'#F5795D','지방자취국':'#9BCABB',Easydew:'#F6CB55',FOCUS:'#2353F5'}
// 같은 작품의 목록과 상세 화면이 공유하는 진행도와 글자별 마지막 접촉 시각
const focusMemory={progress:0,ink:Array(5).fill(-Infinity)}
function resetFocus(){focusMemory.progress=0;focusMemory.ink.fill(-Infinity)}
function focusArt(host,theme=accents.FOCUS){
 const canvas=document.createElement('canvas'),layer=document.createElement('canvas'),ctx=layer.getContext('2d'),out=canvas.getContext('2d')
 canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;z-index:3;touch-action:none'
 canvas.style.background='#efefed';host.append(canvas)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 // 3차원 글자 단면. 바깥 윤곽은 시계 방향, 구멍은 반시계 방향.
 const outer='18,0 58,0 76,18 76,82 58,100 18,100 0,82 0,18'
 const paths=[
 ['0,0 74,0 74,23 25,23 25,40 63,40 63,62 25,62 25,100 0,100'],
 [outer,'29,23 24,28 24,72 29,77 47,77 52,72 52,28 47,23'],
 ['18,0 58,0 76,18 76,37 52,37 52,28 47,23 29,23 24,28 24,72 29,77 47,77 52,72 52,63 76,63 76,82 58,100 18,100 0,82 0,18'],
 ['0,0 24,0 24,72 29,77 47,77 52,72 52,0 76,0 76,82 58,100 18,100 0,82'],
 ['16,0 60,0 76,16 76,31 52,31 52,25 48,21 28,21 24,25 24,34 29,39 59,39 76,56 76,83 59,100 17,100 0,83 0,69 24,69 24,75 28,79 48,79 52,75 52,66 47,61 17,61 0,44 0,16']
 ].map(g=>g.map(s=>s.split(' ').map(v=>v.split(',').map(Number))))
 const rest=[[-91,-180,-.17],[76,-147,.12],[-12,0,-.06],[-86,145,.12],[82,173,-.17]]
 const clamp=v=>Math.min(1,Math.max(0,v))
 const duration=1600,fade=1350,returnTime=1600
 let returning=false,returnAt=0,startProgress=0
 function queueReturn(){
  startProgress=focusMemory.progress
  returning=startProgress>0
  returnAt=performance.now()+200
  kick()
 }
 let dx=0,dy=0,raf=0,last=0,visible=false,stop=false,down=null,suppress=false,inside=false,point=null,keyboard=false
 const hits=paths.map(()=>[]),ink=focusMemory.ink
 function shade(i,base,time){
  const amount=clamp(1-(time-ink[i])/fade)
  if(!amount)return base
  const t=amount*amount*(3-2*amount),accent=theme||'#222222'
  return 'rgb('+[1,3,5].map(k=>Math.round(parseInt(base.slice(k,k+2),16)*(1-t)+parseInt(accent.slice(k,k+2),16)*t)).join(',')+')'
 }
 // 사용자가 글자의 구멍이나 여백을 지나갈 때는 색이 바뀌지 않도록 실제 윤곽으로 검사
 function contains(r,X,Y){
  let yes=false
  for(let j=0,k=r.length-1;j<r.length;k=j++){
   const [x,y]=r[j],[a,b]=r[k]
   if((y>Y)!=(b>Y)&&X<(a-x)*(Y-y)/(b-y)+x)yes=!yes
  }
  return yes
 }
 function touchAt([x,y],time){
  hits.forEach((shapes,i)=>{
   if(shapes.some(rings=>rings.reduce((v,r)=>v!==contains(r,x,y),false)))ink[i]=time
  })
 }
 function polygon(points,fill){
  ctx.beginPath()
  points.forEach(r=>{r.forEach(([a,b],k)=>k?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath()})
  ctx.fillStyle=fill;ctx.fill('evenodd');ctx.stroke()
 }
 function letter(i,t,time,now){
  hits[i]=[]
  const u=1-t,[a,b,rot]=rest[i],phase=i*1.55
  const dest=(i-2)*90, inner=i===1||i===3
  const mixX=inner?1-u**4:1-u**3
  const cx=250+a*(1-mixX)+dest*mixX+dx*u*(9+i*2)
  const cy=318+b*(i===1||i===3?1-t**3:u)+Math.max(0,1-t*2)*(Math.sin(time*1.25+phase)*5+dy*(10+i))
  const yaw=(-.59+dx*.32+Math.sin(phase)*.13)*u-.09*t
  const pitch=(.38-dy*.25+Math.cos(phase)*.11)*u+.095*t
  const roll=(rot+dx*.13+Math.sin(time*.77+phase)*.03)*u
  const sz=1.22-.27*Math.sin(t*Math.PI)-.25*t
  const sin=Math.sin,cos=Math.cos
  function project([px,py],z){
   const X=px-38,Y=py-50,A=X*cos(yaw)+z*sin(yaw),B=Y*cos(pitch)-(z*cos(yaw)-X*sin(yaw))*sin(pitch)
   return [cx+sz*(A*cos(roll)-B*sin(roll)),cy+sz*(B*cos(roll)+A*sin(roll))]
  }
  const faces=paths[i].map(r=>r.map(p=>project(p,17)))
  paths[i].forEach((r,j)=>r.forEach((p,k)=>{
   const n=(k+1)%r.length,A=faces[j][k],B=faces[j][n],D=project(p,-17),C=project(r[n],-17)
   const vx=B[0]-A[0],vy=B[1]-A[1]
   if(vx*(D[1]-A[1])-vy*(D[0]-A[0])>=0)return
   hits[i].push([[A,B,C,D]])
   polygon([[A,B,C,D]],shade(i,-vx>Math.abs(vy)*.65?'#bebebc':'#dadad8',now))
  }))
  hits[i].push(faces)
  polygon(faces,shade(i,'#ffffff',now))
 }
 function loop(now){
  raf=0;if(!visible||stop)return
  const dt=last?clamp((now-last)/100)*100:0;last=now
  if(inside||keyboard)focusMemory.progress=clamp(focusMemory.progress+dt/duration)
  else if(returning&&now>=returnAt){
   focusMemory.progress=clamp(startProgress-(now-returnAt)/returnTime)
   if(focusMemory.progress<.00001){resetFocus();returning=false}
  }
  const p=focusMemory.progress,t=p*p*(3-2*p)
  const w=canvas.width,h=canvas.height
  ctx.setTransform(w/500,0,0,h/636,0,0)
  ctx.clearRect(0,0,500,636)
  ctx.lineJoin='round';ctx.lineWidth=1.65;ctx.strokeStyle='#161616'
  // 4개 프레임 모서리는 선명하게 두고 글자만 서서히 초점을 맞춘다.
  out.setTransform(w/500,0,0,h/636,0,0)
  out.fillStyle='#efefed';out.fillRect(0,0,500,636)
  out.lineWidth=1.65;out.strokeStyle='#161616'
  for(const sx of [-1,1])for(const sy of [-1,1]){
   const a=250+sx*(213+20*t),b=318+sy*(275-195*t)
   out.beginPath();out.moveTo(a-16*sx,b);out.lineTo(a,b);out.lineTo(a,b-16*sy);out.stroke()
  }
  if(p===1&&inside&&point)touchAt(point,now)
  for(const i of [0,4,1,3,2])letter(i,reduce.matches?1:t,reduce.matches?0:now/1000,now)
  out.setTransform(1,0,0,1,0,0)
  const blur=(1-t)*w*.009
  if('filter' in out)out.filter=blur>.08?'blur('+blur+'px)':'none'
  else canvas.style.filter=blur>.08?'blur('+(blur*host.clientWidth/w)+'px)':'none'
  out.drawImage(layer,0,0);if('filter' in out)out.filter='none'
  if(p<1?(!reduce.matches||inside||keyboard||returning):returning||ink.some(v=>now-v<fade))kick()
 }
 function kick(){if(!raf&&visible&&!stop)raf=requestAnimationFrame(loop)}
 function size(){
  const w=host.clientWidth,h=host.clientHeight,d=Math.min(3,Math.max(1.5,devicePixelRatio||1))
  if(!w||!h)return
  canvas.width=layer.width=Math.round(w*d);canvas.height=layer.height=Math.round(h*d);kick()
 }
 function aim(e){
  const r=canvas.getBoundingClientRect()
  const next=[(e.clientX-r.left)/r.width*500,(e.clientY-r.top)/r.height*636]
  if(next[0]<0||next[0]>500||next[1]<0||next[1]>636){leave();return}
  if(!inside)last=performance.now()
  returning=false;inside=true;keyboard=false
  if(focusMemory.progress===1){
   const now=performance.now()
   // 빠른 스윕에도 중간 글자가 빠지지 않게 포인터 이동 경로를 보간
   if(point){
    const n=Math.ceil(Math.hypot(next[0]-point[0],next[1]-point[1])/5)
    for(let k=1;k<n;k++)touchAt(point.map((v,j)=>v+(next[j]-v)*k/n),now)
   }
   touchAt(next,now)
  }
  point=next;kick()
 }
 function leave(){
  if(point&&focusMemory.progress===1)touchAt(point,performance.now())
  if(inside&&!keyboard)queueReturn()
  inside=false;point=null;kick()
 }
 canvas.onpointerenter=e=>{if(e.pointerType!=='touch')aim(e)}
 canvas.onpointerdown=e=>{suppress=false;down=[e.clientX,e.clientY,performance.now()];canvas.setPointerCapture(e.pointerId);aim(e)}
 canvas.onpointermove=e=>{
  if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)suppress=true
  if(down||e.pointerType!=='touch')aim(e)
 }
 canvas.onpointerleave=leave
 canvas.onpointerup=e=>{
  if(down&&performance.now()-down[2]>400)suppress=true
  down=null;if(e.pointerType!=='mouse')leave()
 }
 canvas.onpointercancel=()=>{down=null;leave()}
 canvas.onclick=e=>{if(suppress){e.preventDefault();e.stopPropagation();suppress=false}}
 function keyFocus(){if(!down&&host.matches(':focus-visible')){returning=false;keyboard=true;last=performance.now();kick()}}
 function keyLeave(){if(keyboard&&!inside)queueReturn();keyboard=false}
 host.addEventListener('focus',keyFocus);host.addEventListener('blur',keyLeave)
 const ro=new ResizeObserver(size);ro.observe(host)
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(visible)size();else leave()})
 io.observe(canvas)
 return {play(){
  focusMemory.progress=1;ink.fill(performance.now());returning=false
  if(!inside&&!keyboard)queueReturn()
  kick()
 },reset(){leave();returning=false;resetFocus();kick()},color(c){theme=c;kick()},destroy(){stop=true;host.removeEventListener('focus',keyFocus);host.removeEventListener('blur',keyLeave);ro.disconnect();io.disconnect();cancelAnimationFrame(raf);canvas.remove()}}
}

// DIGGING — 목록과 상세에서 같은 LP 회전각과 음표를 이어 쓴다.
const digNotes=[]
let vinylAngle=0
function resetDig(){digNotes.length=0;vinylAngle=0}
function diggingArt(host){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=1250;canvas.height=1590;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;z-index:3;touch-action:none;background:#efefed'
 host.append(canvas)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const cx=250,cy=327,R=193,ink='#181818',paper='#efefed',tau=2*Math.PI
 let frame=0,dead=false,previous=null,travel=0,down=null,drag=false
 const disc=document.createElement('canvas')
 disc.width=disc.height=1000
 const g=disc.getContext('2d')
 g.setTransform(2.5,0,0,2.5,500,500)
 function ring(r,fill,line=ink,width=1.6){
  g.beginPath();g.arc(0,0,r,0,tau)
  if(fill){g.fillStyle=fill;g.fill()}
  g.strokeStyle=line;g.lineWidth=width;g.stroke()
 }
 function arc(r,start,length,line,width){
  g.beginPath();g.arc(0,0,r,start,start+length);g.lineWidth=width;g.strokeStyle=line;g.stroke()
 }
 ring(R,'#222222');ring(188,null,'#898985',1.1)
 for(let track=0;track<4;track++){
  for(let j=0;j<6;j++){
   const r=77+track*28+j*4
   ring(r,null,j===0?'#787875':'#484846',j===0?1.15:.96)
   arc(r,3.67+.0017*r,.53,'#93938f',1)
   arc(r,.61+.0017*r,.36,'#696966',1)
  }
 }
 g.lineCap='round'
 for(const r of [139,146,153,166])arc(r,3.97,.29,'#efefed',1.55)
 for(const r of [94,101,108])arc(r,.83,.24,'#d1d1ce',1.3)
 ring(68,accents.DIGGING);ring(57,null,ink,1.45)
 // 라벨의 비대칭 곡선으로 회전 방향을 표시한다.
 g.save();g.clip()
 g.fillStyle='#fff'
 g.fill(new Path2D('M-64 18 Q-29 -2 -2 24 T66 17 V64 H-64Z'))
 g.strokeStyle=ink;g.lineWidth=1.7
 g.stroke(new Path2D('M-64 18 Q-29 -2 -2 24 T66 17'))
 g.restore()
 ring(57,null);ring(8,paper)
 function emit(x){
  if(motion.matches)return
  const rand=Math.random,dx=Math.max(-150,Math.min(150,x))
  digNotes.push({born:performance.now(),life:1000+rand()*450,
   x:cx+dx+rand()*18-9,y:cy-Math.sqrt(R*R-dx*dx)-4,
   kind:Math.floor(rand()*4),size:.8+rand()*.4,drift:rand()*52-26,
   tilt:rand()*.72-.36,rise:78+rand()*30,coral:rand()<.42})
  if(digNotes.length>12)digNotes.shift()
 }
 function drawNotes(now){
  if(motion.matches)digNotes.length=0
  for(let j=digNotes.length-1;j>=0;j--){
   const n=digNotes[j],t=Math.max(0,(now-n.born)/n.life)
   if(t>=1){digNotes.splice(j,1);continue}
   const wave=Math.sin(2*Math.PI*t),size=n.size*(.62+.38*Math.min(1,t*7))
   ctx.save()
   ctx.translate(n.x+n.drift*t+wave*5,n.y-n.rise*t*(1.35-.35*t))
   ctx.rotate(n.tilt+.19*wave)
   ctx.scale(size,size)
   ctx.globalAlpha=Math.min(1,t*10,2.1*(1-t))
   ctx.fillStyle=n.coral?accents.DIGGING:'#191919'
   ctx.strokeStyle='#191919';ctx.lineWidth=1.65;ctx.lineCap='round'
   function head(x,y){
    ctx.beginPath();ctx.ellipse(x,y,6.7,4.6,-.38,0,2*Math.PI);ctx.fill();ctx.stroke()
   }
   const pair=n.kind>=2
   ctx.beginPath()
   if(pair){
    ctx.moveTo(-5,0);ctx.lineTo(-5,-23);ctx.lineTo(14,-28);ctx.lineTo(14,-5)
    ctx.moveTo(-5,-20);ctx.lineTo(14,-25)
    if(n.kind===3){ctx.moveTo(-5,-15);ctx.lineTo(14,-20)}
   }else{
    ctx.moveTo(5,0);ctx.lineTo(5,-26)
    if(n.kind===1)ctx.bezierCurveTo(6,-18,19,-20,13,-10)
   }
   ctx.stroke()
   if(pair){head(-10,0);head(9,-5)}else head(0,0)
   ctx.restore()
  }
 }
 // 기본 한 바퀴 18초. 비비는 동안은 자동 회전을 멈추고 손의 방향을 따른다.
 let lastFrame=performance.now(),lastScratch=-Infinity,nextNote=lastFrame+350
 function draw(now){
  frame=0
  if(dead)return
  const dt=Math.max(0,Math.min(60,now-lastFrame))
  lastFrame=now
  if(!motion.matches){
   const blend=Math.min(1,Math.max(0,(now-lastScratch-90)/350))
   vinylAngle=(vinylAngle+dt*tau/18000*blend)%tau
   if(now>=nextNote&&blend===1){
    emit((Math.random()-.5)*270)
    nextNote=now+(previous?480+Math.random()*240:1150+Math.random()*650)
   }
  }
  ctx.setTransform(2.5,0,0,2.5,0,0)
  ctx.fillStyle=paper;ctx.fillRect(0,0,500,636)
  ctx.save();ctx.translate(cx,cy)
  ctx.beginPath();ctx.arc(0,6,R,0,tau);ctx.fillStyle='#444441';ctx.fill()
  ctx.strokeStyle=ink;ctx.lineWidth=1.65;ctx.stroke()
  ctx.rotate(vinylAngle);ctx.drawImage(disc,-200,-200,400,400)
  ctx.restore()
  drawNotes(now)
  if(!motion.matches)wake()
 }
 function wake(){if(!dead&&!frame)frame=requestAnimationFrame(draw)}
 function turn(delta,x,distance){
  lastScratch=performance.now()
  nextNote=lastScratch+550
  vinylAngle=(vinylAngle+delta*1.65)%tau
  travel+=distance
  const recent=digNotes[digNotes.length-1]
  if(travel>=7&&(!recent||lastScratch-recent.born>=85)){emit(x);travel=0}
  wake()
 }
 function aim(e){
  if(!e.isPrimary&&e.isPrimary!==undefined)return
  const rect=canvas.getBoundingClientRect()
  const x=(e.clientX-rect.left)*500/rect.width-cx,y=(e.clientY-rect.top)*636/rect.height-cy
  const radius=Math.hypot(x,y)
  if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)drag=true
  if(radius>R){previous=null;travel=0;return}
  if(previous){
   const {x:u,y:v}=previous,dx=x-u,dy=y-v,d=Math.hypot(dx,dy)
   if(d<.6)return
   // 원을 따라 움직이면 포인터 각도를 따라가고, 중심을 가로지를 때는 직선 스크래치로 전환한다.
   const angle=Math.atan2(u*y-v*x,u*x+v*y)
   const delta=Math.min(radius,Math.hypot(u,v))<44||Math.abs(angle)>1.5||Math.abs(angle)<d/1200
    ? (Math.abs(dx)>Math.abs(dy)?dx:dy)/132 :angle
   if(Math.abs(delta)>.0001)turn(delta,x,d)
  }
  if(!previous)nextNote=Math.min(nextNote,performance.now()+240)
  previous={x,y}
 }
 function leave(){previous=null;travel=0}
 canvas.onpointerenter=canvas.onpointermove=aim
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  drag=false;down={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);leave();aim(e)
 }
 canvas.onpointerleave=leave
 canvas.onpointerup=canvas.onpointercancel=e=>{down=null;if(e.pointerType!=='mouse')leave()}
 canvas.onclick=e=>{if(drag){e.preventDefault();e.stopPropagation();drag=false}}
 function key(e){
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();const sign=e.key==='ArrowLeft'?-1:1;turn(sign*.32,sign*60,42)
 }
 host.addEventListener('keydown',key)
 motion.addEventListener('change',wake)
 draw(performance.now())
 return {play(){turn(.85,0,30);emit(-86);emit(84)},destroy(){dead=true;cancelAnimationFrame(frame);motion.removeEventListener('change',wake);host.removeEventListener('keydown',key);canvas.remove()}}
}
// 지방자취국 — 가구와 산책로를 같은 좌표계에 놓고 카메라 각도에 따라 다시 투영한다.
function roomArt(host,state){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=1000;canvas.height=1272;canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;z-index:3;touch-action:pan-y;background:#efefed'
 host.append(canvas)
 const ink='#1b1b1a',white='#fff',paper='#efefed',grey='#d7d7d4',mint=accents['지방자취국'],pi=Math.PI
 let a,b,h,v
 const P=(x,y,z=0)=>[250+x*a-y*b,377+(x*b+y*a)*h-z*v]
 function paint(fill,line=ink,w=1.65){
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
 }
 function poly(points,f,l,w){
  c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p))
  if(f)c.closePath()
  paint(f,l,w)
 }
 const face=(pts,...args)=>poly(pts.map(p=>P(...p)),...args)
 function oval(x,y,r,s,f,l,w){c.beginPath();c.ellipse(x,y,r,s,0,0,pi*2);paint(f,l,w)}
 function slab(x,y,z,dx,dy,dz,top=white,front=paper,right=grey){
  const X=x+dx,Y=y+dy,Z=z+dz
  face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],front)
  face([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],right)
  face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],top)
 }
 function room(){
  slab(-124,-124,0,248,248,12,paper,white,grey)
  slab(-124,-124,12,6,248,190)
  slab(-118,-124,12,242,6,190,white,'#e6e6e3')
  const wall=(y,Y,z,Z,f)=>face([[-117,y,z],[-117,Y,z],[-117,Y,Z],[-117,y,Z]],f)
  wall(-68,83,58,172,white);wall(-61,76,65,165,mint)
  wall(5,10,65,165,white);wall(-61,76,98,102,white)
  for(let i=0;i<9;i++){const z=170-i*(8-6.5*state.p);wall(-73,88,z-8,z,white)}
  slab(-118,-69,55,11,155,4)
  face([[-117,99,166],[-117,99,102]])
  oval(...P(-117,99,102),3,3,ink)
  if(state.p>0){
   c.globalAlpha=.36*state.p
   for(let y of [-59,11])face([[-115,y,12],[-115,y+61,12],[70,y+67+state.x*22,12],[70,y+6+state.x*22,12]],mint,null)
   c.globalAlpha=1
  }
  face([[-22,-117,95],[54,-117,95],[54,-117,172],[-22,-117,172]],white)
  for(const r of [24,7])face(Array.from({length:50},(_,i)=>[16+r*Math.cos(i*pi/25),-117,133+r*Math.sin(i*pi/25)]),r===24?ink:white)
  slab(-103,-107,12,205,112,34)
  slab(-103,-107,46,205,112,18,white,paper)
  slab(-95,-94,64,40,85,11,white,paper)
  slab(-39,-110,33,144,118,34,paper,white,grey)
  face([[-20,8,33],[-20,8,67],[-20,-110,67]])
  const [u,t]=P(-29,80,12)
  poly([[u-21,t-33],[u-16,t],[u+16,t],[u+21,t-33]],white)
  oval(u,t-33,21,7,grey)
  for(let i=-1;i<=1;i++){
   c.save();c.translate(u,t-33);c.rotate(i*.81)
   poly([[0,0],[0,-29]])
   c.beginPath();c.moveTo(0,-20);c.quadraticCurveTo(-21,-33,0,-54);c.quadraticCurveTo(20,-34,0,-20);paint(i?white:mint);c.restore()
  }
 }
 // 모서리를 둥글게 돌아 집 뒤로 이어지는 산책로
 function walk(t,r=174){
  const d=(t%1)*4,j=Math.floor(d),s=d-j,k=112
  const angle=Math.max(0,(s-.7)/.3)*pi/2
  let x=s<.7?-k+2*k*s/.7:k+(r-k)*Math.sin(angle),y=-k-(r-k)*Math.cos(angle)
  for(let i=0;i<j;i++)[x,y]=[-y,x]
  return [x,y]
 }
 // 블라인드가 대부분 걷힌 뒤에만 걸음을 시작한다.
 let breath=0,activity=state.p>.8?1:0
 function person([x,y],dir,i,time){
  const [u,t]=P(x,y),phase=time*9.6+i*3,step=Math.sin(phase)*activity
  const rest=1-activity,cycle=breath*2.35+i*1.4
  const bob=2*Math.abs(step)+1.6*rest*Math.sin(cycle)
  const coat=[mint,white,ink,white,mint,ink][i],hat=i%3
  c.save();c.translate(u,t);c.scale(dir,1)
  oval(3,0,17,5,'#d7d7d3',null)
  for(let leg of [-1,1]){
   const foot=leg*(4+step*9),lift=Math.max(0,leg*Math.cos(phase))*5*activity
   poly([[leg*5,-20-bob],[foot,-4-lift],[foot+3,-4-lift]],null,ink,4)
   oval(foot+2,-3-lift,5,2.4,ink)
  }
  c.translate(0,-bob)
  c.beginPath();c.roundRect(-14,-42,27,26,8);paint(coat)
  if(i%2===0){c.beginPath();c.roundRect(-20,-38,10,19,4);paint(white)}
  poly([[-7,-34],[-9-step*7,-23]],null,coat===ink?white:ink,2.5)
  oval(-9-step*7,-23,3.5,3.5,white)
  c.translate(0,-38);c.rotate(rest*(.14+.05*Math.sin(cycle)));c.translate(0,38)
  oval(1,-52,17,16,white)
  if(hat===0){
   c.beginPath();c.arc(0,-55,18,pi,2*pi);paint(mint)
   poly([[-18,-55],[22,-55]],null,ink,3)
  }else if(hat===1){
   oval(-10,-68,7,7,ink)
   c.beginPath();c.moveTo(-15,-45);c.bezierCurveTo(-27,-70,9,-80,17,-57);c.lineTo(2,-60);c.lineTo(-6,-48);c.closePath();paint(ink)
  }else{
   c.beginPath();c.arc(0,-56,17,pi,2*pi);paint(ink)
   c.beginPath();c.roundRect(-18,-61,36,7,3);paint(white)
  }
  for(let dx of [2,12]){
   if(activity>.17)oval(dx,-49,1.55,2.3,ink,null)
   else {
    c.beginPath();c.moveTo(dx-2.7,-49);c.quadraticCurveTo(dx,-46,dx+2.7,-49);paint(null,ink,1.9)
   }
  }
  poly([[6,-44],[8,-43],[10,-44]],null,ink,1.3)
  c.restore()
  if(rest>0){
   c.save()
   c.translate(Math.min(478,Math.max(16,u+4)),t-85-bob)
   for(let j=0;j<3;j++){
    const wave=Math.sin(cycle-j*.65)
    c.globalAlpha=rest*(.79+.17*wave)
    const X=-8+j*10,Y=-j*6+2*wave,r=2.4+j*.5
    const z=[[X-r,Y-r],[X+r,Y-r],[X-r,Y+r],[X+r,Y+r]]
    poly(z,null,paper,4)
    poly(z,null,ink,1.7)
   }
   c.restore()
  }
 }
 function draw(){
  const yaw=pi/4+state.x*.19,pitch=.55+state.y*.105
  a=Math.cos(yaw);b=Math.sin(yaw);h=Math.sin(pitch);v=Math.cos(pitch)
  c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round'
  c.fillStyle=paper;c.fillRect(0,0,500,636)
  for(const r of [207,142])face(Array.from({length:100},(_,i)=>walk(i/100,r)),r===207?'#fafaf8':paper,'#b8b8b4',1.25)
  c.setLineDash([5,9]);face(Array.from({length:101},(_,i)=>walk(i/100)),null,'#c8c8c4',1.35);c.setLineDash([])
  const people=Array.from({length:6},(_,i)=>{
   const t=(state.time/23+i/6+.044)%1,p=walk(t),next=walk(t+.002)
   return {p,i,dir:P(...next)[0]>P(...p)[0]?1:-1,depth:P(...p)[1]}
  }).sort((l,r)=>l.depth-r.depth)
  const front=o=>o.depth>377
  for(const o of people)if(!front(o))person(o.p,o.dir,o.i,state.time)
  room()
  for(const o of people)if(front(o))person(o.p,o.dir,o.i,state.time)
 }
 let raf=0,last=0,x=0,y=0,p=0,visible=true,dead=false
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 function tick(now){
  raf=0
  if(dead||!visible)return
  const dt=last?Math.min(65,now-last):0;last=now
  const k=motion.matches?1:1-Math.exp(-dt/165)
  state.x+=(x-state.x)*k;state.y+=(y-state.y)*k;state.p+=(p-state.p)*k
  const f=Math.min(1,Math.max(0,(state.p-.68)/.22))
  activity=f*f*(3-2*f)
  if(!motion.matches){
   breath+=dt/1000
   state.time+=activity*dt/1000
  }
  draw()
  if(!motion.matches)raf=requestAnimationFrame(tick)
 }
 function wake(){if(!raf&&visible&&!dead)raf=requestAnimationFrame(tick)}
 function aim(e){
  const r=canvas.getBoundingClientRect(),limit=n=>motion.matches?0:Math.min(1,Math.max(-1,n))
  x=limit(2*(e.clientX-r.left)/r.width-1);y=limit(1-2*(e.clientY-r.top)/r.height);p=1;wake()
 }
 function leave(){p=x=y=0;wake()}
 function focus(){if(host.matches(':focus-visible')){p=1;wake()}}
 canvas.onpointerenter=canvas.onpointermove=canvas.onpointerdown=aim
 canvas.onpointerleave=canvas.onpointercancel=leave
 host.addEventListener('focus',focus);host.addEventListener('blur',leave);motion.addEventListener('change',leave)
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;wake()})
 observer.observe(canvas);draw();wake()
 return {play(){state.time+=.8;state.p=1;x=x>0?-.8:.8;wake()},destroy(){dead=true;observer.disconnect();cancelAnimationFrame(raf);motion.removeEventListener('change',leave);host.removeEventListener('focus',focus);host.removeEventListener('blur',leave);canvas.remove()}}
}
// 두 표지의 상태는 목록과 상세에서 공유한다.
const illustrations=[null,{p:0,x:0,y:0,time:0},{p:0,x:0}]
function resetIllustrations(id){
 illustrations.forEach((v,i)=>{if(v&&i!==id)Object.assign(v,{p:0,x:0,y:0,time:0})})
}
function setupProfile(){
 const tabs=document.querySelectorAll('.cv-tabs button')
 function show(active){
  tabs.forEach(b=>{
   b.setAttribute('aria-pressed',b===active)
   document.getElementById(b.getAttribute('aria-controls')).hidden=b!==active
  })
 }
 tabs.forEach((b,i)=>{
  b.onclick=()=>show(b)
  b.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key))return
   e.preventDefault()
   const next=tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length]
   next.focus();show(next)
  }
 })
 const portrait=$('.portrait')
 portrait.onpointermove=e=>{
  if(reduced())return
  const r=portrait.getBoundingClientRect()
  portrait.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*25+'deg')
 }
 portrait.onpointerleave=()=>portrait.style.removeProperty('--tilt')
}
const productPhoto='works/easydew/studio.png'
function photoArt(host){
 const box=document.createElement('div')
 box.className='dew'
 box.setAttribute('aria-hidden','true')
 const marks=[[18,78,1],[24,82,1.3],[28,80,.55],[33,85,1.55],[37,86,.6],[43,82,1.1],[52,85,1.3],[58,80,.85],[65,82,1.2],[69,78,.7],[74,75,.9],[79,72,1.3],[81,68,.7],[54,87,.48],[41,79,.55],[62,84,.5],[20,80,.4]]
 box.innerHTML='<div class="dew-photo"><img alt="" draggable="false" src="'+productPhoto+'">'+marks.map(([x,y,w],i)=>'<i style="left:'+x+'%;top:'+y+'%;width:'+w+'%;transition-delay:'+(i%6)*35+'ms"></i>').join('')+'<b>✦</b><b>✦</b></div>'
 host.append(box)
 function aim(e){
  const r=box.getBoundingClientRect()
  box.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%')
  box.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%')
 }
 box.onpointermove=aim
 return {play(){box.classList.toggle('inspect')},destroy(){box.remove()}}
}

function illustration(host,id){
 const room=id===1,state=illustrations[id],accent=accents[works[id][0]]
 if(room)return roomArt(host,state)
 const paper='#efefed',ink='#191919',white='#fff',side='#d7d7d4'
 const path=(d,f='none')=>'<path d="'+d+'" fill="'+f+'"/>'
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 function fruit(){
  const spots=[[135,379,6],[148,397,3],[175,401,8],[186,420,4],[204,394,3],[235,411,6],[251,389,4],[283,386,9],[304,369,4],[327,338,5],[343,360,3],[346,305,7],[375,318,4],[369,271,7],[385,252,3],[362,227,4],[315,402,3],[162,375,3]]
  return `
  <g stroke-width="1.35">${repeat(4,i=>path('M'+(82+23*i)+' '+(458+i*13)+'q'+(28-4*i)+' -8 '+(56-8*i)+' 0'+('t'+(56-8*i)+' 0').repeat(5)))}</g>
  <g class="fruit">
  ${path('M73 332Q159 392 252 342Q329 305 340 210Q341 188 358 168L370 134 393 141 382 177Q381 190 391 210C450 400 210 548 73 347Z',accent)}
  ${path('M75 341C201 475 398 315 366 186L380 138 M391 210C406 357 232 473 111 386')}
  ${path('M73 332l-9 3 3 13 13 6 3-15Z M370 134q11-9 23 7l-3 8-23-7Z',ink)}
  ${path('M342 199q17-14 44-9 M335 266q-14 45-51 67')}
  ${spots.map(([x,y,r])=>'<ellipse class="spot" cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+r*.8+'" fill="'+ink+'"/>').join('')}
  <g class="shine" opacity="0">${path('M174 190Q176 243 217 246Q177 248 174 302Q170 249 132 246Q171 242 174 190Z',white)}
  ${path('M245 161Q248 190 268 191Q247 194 245 221Q243 194 222 191Q243 188 245 161Z',white)}</g>
  </g>`
 }
 const box=document.createElement('div')
 box.style.cssText='position:absolute;inset:0;z-index:3;background:'+paper+';touch-action:pan-y;overflow:hidden'
 box.setAttribute('aria-hidden','true')
 box.innerHTML='<svg width="100%" height="100%" viewBox="0 0 500 636" fill="none" stroke="'+ink+'" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+fruit()+'</svg>'
 host.append(box)
 const spots=box.querySelectorAll('.spot'),fruitNode=box.querySelector('.fruit'),shine=box.querySelector('.shine')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const stars=Array.from(shine.children)
 let visible=true,raf=0,last=0,target=0,x=0
 function renderArt(now){
  const {p,x}=state
  // 한 주기에 큰 점프 한 번, 작은 점프 한 번. 물결은 제자리에 둔다.
  const t=now%2450/2450,high=t<.56,u=high?t/.56:(t-.56)/.44
  const lift=motion.matches?0:4*u*(1-u)*(1-p)
  const y=-(high?33:19)*lift-18*p
  const tilt=x*9+lift*(high?2:-1.6)
  fruitNode.setAttribute('transform','translate(0 '+y+') rotate('+tilt+' 250 340)')
  spots.forEach((r,i)=>r.setAttribute('opacity',Math.min(1,Math.max(0,1+i*.045-2*p))))
  shine.setAttribute('opacity',Math.min(1,Math.max(0,(p-.32)/.55)))
  if(p>.32)stars.forEach((star,i)=>{
   const scale=motion.matches?1:.95+.15*Math.sin(now/205+i*Math.PI)
   const cx=i?245:174,cy=i?191:246
   star.setAttribute('transform','translate('+cx+' '+cy+') scale('+scale+') translate('+(-cx)+' '+(-cy)+')')
  })
 }
 function wake(){if(visible&&!raf)raf=requestAnimationFrame(step)}
 function step(now){
  raf=0
  if(!visible)return
  const k=motion.matches?1:1-Math.exp(-Math.max(0,Math.min(60,now-last))/(target?155:255))
  last=now
  state.p+=(target-state.p)*k;state.x+=(x-state.x)*k
  if(Math.abs(state.p-target)+Math.abs(state.x-x)<.002){state.p=target;state.x=x}
  renderArt(now)
  if(!motion.matches)wake()
 }
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()})
 observer.observe(box)
 motion.addEventListener('change',wake)
 function run(p,v){target=p;x=motion.matches?0:v;wake()}
 function aim(e){const r=box.getBoundingClientRect();run(1,Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1)))}
 function leave(){run(0,0)}
 function focus(){if(host.matches(':focus-visible'))run(1,0)}
 box.onpointerenter=box.onpointermove=box.onpointerdown=aim
 box.onpointerleave=box.onpointercancel=leave
 host.addEventListener('focus',focus);host.addEventListener('blur',leave)
 renderArt(performance.now());wake()
 return {play(){state.p=target?0:1;state.x=x>0?-1:1;renderArt(performance.now());wake()},destroy(){visible=false;cancelAnimationFrame(raf);observer.disconnect();motion.removeEventListener("change",wake);host.removeEventListener('focus',focus);host.removeEventListener('blur',leave);box.remove()}}
}
let workArt,detailArt
const poster=$('#poster'),names=$('#names'),facts=$('#facts'),visit=$('#visit')
let active=0
const covers=works.map(w=>{const img=new Image();img.src=w[5];img.alt=w[0];poster.append(img);return img})
function layout(){
 const row=names.querySelector('[aria-pressed=true]')
 if(row)$('#mark').style.transform='translateY('+(row.offsetTop+(row.offsetHeight-$('#mark').offsetHeight)/2)+'px)'
}
// 썸네일 쪽으로 가로질러 이동하는 동안에만 다른 행의 선택을 잠시 보류한다.
let previousPoint=null,pendingRow=0
function cancelRow(){clearTimeout(pendingRow);pendingRow=0}
function towardPoster(e){
 if(!previousPoint||e.timeStamp-previousPoint.time>180)return false
 const r=poster.getBoundingClientRect(),dx=previousPoint.x-e.clientX
 if(dx<=0||r.right>e.clientX)return false
 const y=e.clientY+(e.clientY-previousPoint.y)*(e.clientX-r.right)/dx
 return y>=r.top-24&&y<=r.bottom+24
}
names.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return
 previousPoint={x:e.clientX,y:e.clientY,time:e.timeStamp}
})
names.addEventListener('pointerleave',()=>{cancelRow();previousPoint=null})
function bindRow(b,i){
 function defer(){
  cancelRow()
  pendingRow=setTimeout(()=>{if(b.isConnected&&b.matches(':hover'))selectWork(i)},145)
 }
 b.onpointerenter=e=>{
  if(e.pointerType!=='mouse')return
  cancelRow()
  if(active===i)return
  if(towardPoster(e))defer()
  else selectWork(i)
 }
 b.onpointermove=e=>{if(pendingRow&&towardPoster(e))defer()}
 b.onpointerleave=cancelRow
}
function selectWork(i,force=false){
 cancelRow()
 if(active===i&&!force)return
 const old=active;active=i
 if(i!==diggingId)resetDig()
 if(i!==3)resetFocus()
 workArt?.destroy();workArt=null
 if(works[i][0]==='FOCUS')workArt=focusArt(poster)
 resetIllustrations(i)
 if(i===diggingId)workArt=diggingArt(poster)
 if(i===1||i===2)workArt=illustration(poster,i)
 $('#mark').style.background=accents[works[i][0]]||'#181818'
 names.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.id===i)))
 layout()
 covers.forEach((img,k)=>{img.getAnimations().forEach(a=>a.cancel());img.hidden=k!==i&&k!==old;img.style.zIndex=k===i?2:1;img.setAttribute('aria-hidden',String(k!==i))})
 const [title,,role,type,year]=works[i]
 poster.setAttribute('aria-label',i===diggingId?'DIGGING LP 돌리기 · 클릭하면 상세 보기':title+' 상세 보기')
 facts.innerHTML='<span>(Role)</span>'+role+'<span>(Type)</span>'+type+'<span>(Year)</span>'+year
 if(!reduced()&&old!==i){
 facts.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],350)
 }
}
poster.onclick=visit.onclick=enterWork
function render(q='',wanted=0){
 names.innerHTML='<i id="mark" aria-hidden="true"></i>'
 const ids=works.map((_,i)=>i).filter(i=>works[i].slice(0,7).filter((_,k)=>k!==5).join(' ').toLowerCase().includes(q.toLowerCase()))
 $('#results').hidden=!q
 $('#match').textContent=ids.length?ids.length+' results':'No works found'
 $('#reset').onclick=()=>render()
 $('#total').textContent=number(ids.length)
 $('.w-preview').hidden=visit.hidden=$('#mark').hidden=!ids.length
 ids.forEach((i,k)=>{
 const b=document.createElement('button')
 b.dataset.id=i;b.style.setProperty('--i',k)
 if(i===1)b.lang='ko'
 b.innerHTML=works[i][0]+'<em>'+works[i][1]+'</em>'
 bindRow(b,i)
 b.onfocus=()=>selectWork(i)
 b.onclick=e=>{selectWork(i);if(!e.detail||e.pointerType==='mouse'||(!e.pointerType&&matchMedia('(hover:hover)').matches))enterWork()}
 names.append(b)
 })
 if(ids.length)selectWork(ids.includes(wanted)?wanted:ids[0],true)
}

const opening=$('#opening'), stage=$('.stage'),lens=$('.lens'), echo=$('.echo')
const reduceHome=matchMedia('(prefers-reduced-motion:reduce)')
lens.append($('.plane').cloneNode(true))
let openingTimer
function finishIntro(){
 clearTimeout(openingTimer)
 opening.hidden=true
 document.querySelectorAll('header,#home').forEach(el=>el.inert=false)
}
function playIntro(){
 clearTimeout(openingTimer)
 opening.hidden=false
 document.querySelectorAll('header,#home').forEach(el=>el.inert=true)
 centerLens()
 openingTimer=setTimeout(finishIntro,8100)
}
$('#opening button').onclick=finishIntro
opening.addEventListener('animationend',e=>{if(e.animationName==='liftInk')finishIntro()})
document.addEventListener('keydown',e=>{if(!opening.hidden&&['Escape','Enter',' '].includes(e.key)){e.preventDefault();finishIntro()}})
addEventListener('hashchange',finishIntro)
$('.replay').onclick=playIntro

// 두 레이어의 같은 지점에 렌즈 중심과 확대 기준점을 맞춘다.
let tx=.75,ty=.24,lx=tx,ly=ty,lensFrame=0
function paintLens(){
 lensFrame=0
 const ease=reduceHome.matches?1:.19
 lx+=(tx-lx)*ease;ly+=(ty-ly)*ease
 stage.style.setProperty('--lx',lx*100+'%')
 stage.style.setProperty('--ly',ly*100+'%')
 stage.style.setProperty('--tilt',(lx-.5)*11+'deg')
 stage.style.setProperty('--bend',1+(ly-.5)*.35)
 if(Math.abs(lx-tx)+Math.abs(ly-ty)>.0002)lensFrame=requestAnimationFrame(paintLens)
}
function targetLens(x,y){
 tx=Math.min(1,Math.max(0,x));ty=Math.min(1,Math.max(0,y))
 if(!lensFrame)lensFrame=requestAnimationFrame(paintLens)
}
function centerLens(){
 stage.classList.remove('press')
 stage.classList.remove("tracking");targetLens(.75,.24)
}
function trackLens(e){
 if(!e.isPrimary)return
 stage.classList.add("tracking")
 const r=stage.getBoundingClientRect()
 targetLens((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
}
function pulse(){
 stage.classList.add('press')
 if(reduceHome.matches)return
 echo.getAnimations().forEach(a=>a.cancel())
 echo.animate([{opacity:.58,transform:'translate(-50%,-50%) scale(.7)'},{opacity:0,transform:'translate(-50%,-50%) scale(2.25)'}],{duration:850,easing:'ease-out'})
}
// 원래 화면과 확대 렌즈에서 동일한 궤적을 그린다.
function setupOrbits(){
 const tau=Math.PI*2,limit=10
 const layers=[...stage.querySelectorAll('.orbit>g')]
 function pair(tag){
  return layers.map(parent=>{
   const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
   parent.append(node);return node
  })
 }
 const rings=Array.from({length:6},(_,i)=>{
  const nodes=pair('ellipse')
  for(const el of nodes){el.setAttribute('rx',1);el.setAttribute('ry',1)}
  return {nodes,i}
 })
 const dots=pair('g')
 dots.forEach(g=>g.setAttribute('fill','currentColor'))
 let time=0,last=null,frame=0,active=false,down=null,serial=0
 const points=[]
 function add(ring,angle,radius,speed){
  if(points.length===limit)points.shift().nodes.forEach(n=>n.remove())
  const id=++serial
  const nodes=dots.map(g=>{
   const n=document.createElementNS(g.namespaceURI,'circle')
   n.setAttribute('data-dot',id);g.append(n);return n
  })
  points.push({ring,angle,radius,speed,nodes,born:id<=3?-10:time,phase:ring.phase})
 }
 function pos(r,a){
  const c=Math.cos(a),s=Math.sin(a)
  return [r.a*c+r.c*s,r.b*c+r.d*s]
 }
 function paint(){
  for(const r of rings){
   const i=r.i,trail=i>=2
   const p=trail?(time/6.4+(i-2)/4)%1:0
   r.phase=p
   const size=trail?(.77+.34*p):i===0?1:.94
   const alpha=trail?.43*Math.pow(Math.sin(Math.PI*p),1.4)*(1-.5*p):i===0?.94:.62
   const theta=i===1?1.08-time*tau/35:time*tau/46
   const x=509*size,y=415*size,c=Math.cos(theta),s=Math.sin(theta)
   r.a=x*c;r.b=x*s*.465;r.c=-y*s;r.d=y*c*.465
   const matrix='matrix('+[r.a,r.b,r.c,r.d,0,0].join(' ')+')'
   for(const el of r.nodes){el.setAttribute('transform',matrix);el.setAttribute('opacity',alpha)}
  }
  for(const dot of points){
   const age=time-dot.born
   // 파동이 희미해지면 점은 가장 가까운 고정 궤도로 이어진다.
   if(dot.ring.i>=2&&dot.ring.phase<dot.phase){
    dot.ring=rings[0]
   }
   dot.phase=dot.ring.phase
   const angle=dot.angle+age*dot.speed
   let [x,y]=pos(dot.ring,angle)
   if(dot.ring.i>=2){
    const w=Math.max(0,(dot.phase-.76)/.24),[u,v]=pos(rings[0],angle)
    x+=(u-x)*w;y+=(v-y)*w
   }
   const radius=dot.radius*(1+(reduceHome.matches?0:.9*Math.exp(-age*6)))
   for(const el of dot.nodes){el.setAttribute('cx',x);el.setAttribute('cy',y);el.setAttribute('r',radius)}
  }
 }
 function step(now){
  frame=0
  if(!active||document.hidden)return
  if(last!==null&&!reduceHome.matches)time+=Math.min(70,now-last)/1000
  last=now;paint()
  if(!reduceHome.matches)frame=requestAnimationFrame(step)
 }
 function resume(){
  cancelAnimationFrame(frame);last=null;step(performance.now())
 }
 paint()
 add(rings[0],-2.22,6,.21);add(rings[1],-.57,5,-.28);add(rings[0],2.49,4,.35)
 points.forEach(p=>p.angle+=p.speed*p.born)
 paint()
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;resume()}).observe(stage)
 document.addEventListener('visibilitychange',resume)
 reduceHome.addEventListener('change',resume)
 // 화면 좌표로 계산해 기울기, 모바일 비율과 렌즈 안쪽의 확대를 반영한다.
 function nearest(e){
  const rect=stage.getBoundingClientRect()
  const radius=parseFloat(getComputedStyle(stage).getPropertyValue('--radius'))
  const inside=Math.hypot(e.clientX-rect.left-lx*rect.width,e.clientY-rect.top-ly*rect.height)<radius
  const m=layers[inside?1:0].getScreenCTM()
  if(!m)return null
  let best=null,dist=e.pointerType==='touch'?24:13
  for(const r of rings){
   if(Number(r.nodes[0].getAttribute('opacity'))<.055)continue
   function test(a){
    const [x,y]=pos(r,a)
    const d=Math.hypot(m.a*x+m.c*y+m.e-e.clientX,m.b*x+m.d*y+m.f-e.clientY)
    if(d<dist){dist=d;best={r,a}}
   }
   for(let j=0;j<256;j++)test(j*tau/256)
   if(best?.r===r)for(let k=tau/512;k>.0001;k/=2){const a=best.a;test(a-k);test(a+k)}
  }
  return best
 }
 stage.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0)down={id:e.pointerId,x:e.clientX,y:e.clientY,hit:nearest(e)}
 })
 stage.addEventListener('pointermove',e=>{
  if(down?.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>7)down=null
 })
 stage.addEventListener('pointercancel',()=>{down=null})
 stage.addEventListener('pointerup',e=>{
  if(e.pointerId!==down?.id)return
  const hit=down.hit;down=null
  if(!hit)return
  add(hit.r,hit.a,6+Math.random()*1.5,(serial%2?1:-1)*(.17+Math.random()*.22))
  paint()
 })
}
setupOrbits()

stage.onpointermove=trackLens
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 stage.setPointerCapture(e.pointerId);trackLens(e);pulse()
}
stage.onpointerup=()=>stage.classList.remove('press')
stage.onpointercancel=stage.onblur=centerLens
stage.onpointerleave=e=>{if(e.pointerType==='mouse'&&!e.buttons)centerLens()}
stage.onkeydown=e=>{
 const step={ArrowLeft:[-.045,0],ArrowRight:[.045,0],ArrowUp:[0,-.045],ArrowDown:[0,.045]}[e.key]
 if(step){stage.classList.add('tracking');e.preventDefault();targetLens(tx+step[0],ty+step[1])}
 if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)pulse()}
}
stage.onkeyup=()=>stage.classList.remove('press')
if(!opening.hidden)playIntro()
// 프로젝트 주소와 정보. 첫 항목은 DIGGING의 기획, 전시, 성과를 담는다.
const slugs=['#digging','#local-living','#easydew','#focus']
const projectLinks={"Link": "https://apps.apple.com/kr/app/digging-music-map/id6797371144", "Website": "https://digging-exhibition-app-edition.hyeonwooshin.chatgpt.site/", "Instagram": "https://www.instagram.com/digging_official__/"}
const projects=[
 {team:'Da Capo · 3인',type:'iOS 앱 · 웹사이트 · 전시',role:'서비스 공동 기획 · 전시 설계 · 마케팅 · 팀 운영',result:'App Store 출시 · 졸업 전시',ai:'홍보 문구 초안 작성과 수정',
 story:["DIGGING은 장소에 음악과 한 줄의 사연을 남기고, 그곳을 걸으며 다른 사람의 선곡을 발견하는 iOS 앱입니다.", "추천 목록에서 늘 비슷한 곡을 듣다 문득 궁금해졌습니다. 지금 나와 같은 골목을 걷는 사람은 무슨 음악을 듣고 있을까요?", "팀과 서비스를 공동 기획하고 와이어프레임을 제작했습니다. 전시 공간 설계와 홍보 콘텐츠 제작, 팀 노션 관리도 맡았습니다."],
 slides:[['음악 지도와 발굴한 곡',digAssets.cover,digAssets.outer,digAssets.song],['취향 분석과 재생 화면, 프로필',digAssets.taste,digAssets.play,digAssets.profile],['팀 운영 기록과 전시 공간','digging/log.svg','digging/space.svg'],['홍보 콘텐츠와 전시 현장','digging/feed.svg',digAssets.team],['전시 기간 앱 전체 묻기 156건과 발굴 114건','digging/stats.svg']]},
 {team:'NeoBrick · 4인',type:'대학생 주거 플랫폼',role:'마케팅 전략 · 서비스 기획',result:'서비스 기획안 · 초기 이용자 모집 전략',ai:'생성형 AI 활용',
 story:["지방에서 처음 자취하는 대학생을 위해 방 찾기부터 방문 예약까지 한곳에 모은 주거 서비스 기획안입니다.", "방 사진과 가격을 확인해도 실제로 비어 있는지, 언제 보러 갈 수 있는지는 집주인에게 다시 물어야 했습니다.", "학생과 집주인의 이야기를 바탕으로 공실 확인과 방문 예약을 연결했습니다. 첫 이용자를 모으기 위한 마케팅 전략도 기획했습니다."],
 slides:[["매물 검색과 방문 예약", "slides/local/9.jpg"], ["지역 주거 정보의 한계", "slides/local/4.jpg"], ["대학생 48명 설문", "slides/local/5.jpg"], ["집주인 6명 인터뷰", "slides/local/6.jpg"], ["후기와 공실 확인", "slides/local/7.jpg"], ["계약과 입주 후 생활", "slides/local/10.jpg"], ["서비스 이용 흐름", "slides/local/11.jpg"], ["기존 서비스 비교", "slides/local/15.jpg"], ["비즈니스 모델", "slides/local/18.jpg"], ["대학생 서포터즈와 홍보 계획", "slides/local/20.jpg"]]},
 {team:'지듀-잇 · 3인',type:'가상 옥외광고 (FOOH)',role:'캠페인 기획',result:'광고 기획 부문 대상',ai:'생성형 AI 활용',
 story:["〈#개조〉는 한강에 떨어진 거대한 바나나를 구조하는 이지듀 가상 옥외광고 기획안입니다.", "짧은 광고에서 앰플과 쿠션의 역할을 어떻게 구분해 보여줄 수 있을까요? 변화가 한눈에 보이는 바나나 껍질의 갈색 반점에 주목했습니다.", "지듀-잇 팀과 함께 구조 작전을 11컷의 콘티로 풀었습니다. 설문으로 콘셉트에 대한 반응을 살피고 종이 시안으로 메시지 전달력을 확인했습니다."],
 slides:[...[["제품과 기획 콘셉트", "slides/easy/4.jpg"], ["소비자 니즈와 기획 의도", "slides/easy/5.jpg"], ["소비자 설문과 페르소나", "slides/easy/6.jpg"], ["스토리보드 1–5컷", "slides/easy/7.jpg"], ["스토리보드 6–11컷", "slides/easy/8.jpg"], ["시안 테스트와 기대 효과", "slides/easy/9.jpg"]],['이지듀 광고 기획 부문 대상 상장','works/easydew/award.webp']]},
 {team:'FOCUS · 5인',type:'디지털 워크북',role:'Figma 프로토타입 공동 제작 · 발표자료 제작',result:'REMIND ME UX 개선안',ai:'생성형 AI 활용',
 story:["FOCUS는 어린이가 호흡과 감정 조절을 연습하는 디지털 워크북 REMIND ME의 사용 경험을 개선한 프로젝트입니다.", "미션을 마치면 코인은 쌓였지만, 아이가 그다음에 무엇을 할 수 있는지는 화면에서 잘 드러나지 않았습니다.", "팀원과 함께 미션과 기록, 보상을 연결한 Figma 프로토타입을 만들고 기존 화면에서 무엇을 바꿨는지 발표자료로 정리했습니다."],
 slides:[["최종 UX 제안", "slides/focus/18.jpg"], ["기존 워크북", "slides/focus/8.jpg"], ["개선 전후 비교", "slides/focus/9.jpg"], ["마음숨결", "slides/focus/11.jpg"], ["감정 나무", "slides/focus/12.jpg"], ["정지 신호등", "slides/focus/13.jpg"], ["언어 바꾸기 카드 게임", "slides/focus/14.jpg"], ["아바타 상점", "slides/focus/15.jpg"]]}
]
// Each entry pairs the team's actual material with a planning decision.
const focusOriginal='https://www.figma.com/proto/rBP9yJTM3N4R9Uuf01pYSy/FOCUS?node-id=1734-87&viewport=723%2C273%2C0.03&t=1FYKlUsQF2Llkfvp-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=1734%3A87&show-proto-sidebar=1&page-id=1123%3A2'
const focusEmbed='https://embed.figma.com/proto/rBP9yJTM3N4R9Uuf01pYSy/FOCUS?node-id=1734-87&starting-point-node-id=1734%3A87&page-id=1123%3A2&scaling=scale-down&content-scaling=fixed&show-proto-sidebar=false&embed-host=jh-portfolio'
function mountPrototype(signal){
 const wrap=$('#focus-live'),slot=$('#live-window'),start=$('#live-start'),reset=$('#live-reset')
 $('#live-link').href=focusOriginal
 $('#cb-links').innerHTML='<button type="button" id="live-jump">프로토타입 체험 ↓</button>'
 wrap.hidden=false
 function display(open){
  slot.replaceChildren()
  slot.hidden=reset.hidden=!open
  start.textContent=open?'체험 닫기 ×':'프로토타입 체험 →'
  start.setAttribute('aria-expanded',String(open))
  if(!open)return
  const frame=document.createElement('iframe')
  frame.title='FOCUS · REMIND ME 인터랙티브 프로토타입'
  frame.allowFullscreen=true
  frame.src=focusEmbed
  slot.replaceChildren(frame)
 }
 const scroll=()=>slot.scrollIntoView({block:'center',behavior:reduced()?'instant':'smooth'})
 display(false)
 $('#live-jump').addEventListener('click',()=>{if(slot.hidden)display(true);scroll()},{signal})
 start.addEventListener('click',()=>{display(slot.hidden);if(!slot.hidden)scroll()},{signal})
 reset.addEventListener('click',()=>display(true),{signal})
 signal.addEventListener('abort',()=>{display(false);wrap.hidden=true},{once:true})
}
const drawings=["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M66 169L251 115L465 166L647 108V342L465 402L251 349L66 409Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M251 115V349L465 402V166Z\" fill=\"#d8d8d5\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M66 247L251 193L465 244L647 186M66 320L251 266L465 317L647 259M151 145V384M355 140V373M560 136V370\" fill=\"none\" stroke=\"#191919\" stroke-width=\"1\"/><g transform=\"\"><g class=\"routeLine\"><path d=\"M130 350Q119 210 239 246T446 289Q530 285 519 211\" stroke=\"#F5795D\" stroke-width=\"7\" stroke-dasharray=\"4 15\"/></g></g><ellipse cx=\"130\" cy=\"350\" rx=\"11\" ry=\"11\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"510\" cy=\"259\" rx=\"56\" ry=\"12\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M510 258Q428 167 428 129A82 82 0 1 1 592 129Q592 171 510 258Z\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(510 129) rotate(0) scale(0.39)\"><g class=\"spin\"><ellipse cx=\"0\" cy=\"0\" rx=\"145\" ry=\"145\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"66\" ry=\"66\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"72\" ry=\"72\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"78\" ry=\"78\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"84\" ry=\"84\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"90\" ry=\"90\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"96\" ry=\"96\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"102\" ry=\"102\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"108\" ry=\"108\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"114\" ry=\"114\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"120\" ry=\"120\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"126\" ry=\"126\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"132\" ry=\"132\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"138\" ry=\"138\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><path d=\"M-117 -70Q-83 -125 -22 -134M117 70Q83 125 22 134\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"3\"/><ellipse cx=\"0\" cy=\"0\" rx=\"58\" ry=\"58\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"48\" ry=\"48\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"9\" ry=\"9\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-21 26Q0 40 21 26\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/></g></g><g transform=\"translate(256 138) rotate(-16) scale(0.85)\"><g class=\"floaty\"><path d=\"M0 0V-45L36 -51V-8H33V-40L3 -35V0Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-8\" cy=\"0\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"25\" cy=\"-8\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(352 96) rotate(0) scale(0.75)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"363\" cy=\"412\" rx=\"228\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(349 259) rotate(-19) scale(1)\"><g class=\"\"><rect x=\"-124\" y=\"-132\" width=\"248\" height=\"264\" rx=\"9\" fill=\"#ffffff\"/><rect x=\"-114\" y=\"-122\" width=\"228\" height=\"244\" rx=\"5\" fill=\"#d8d8d5\"/><ellipse cx=\"0\" cy=\"0\" rx=\"70\" ry=\"70\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(349 259) rotate(-10) scale(1)\"><g class=\"\"><rect x=\"-124\" y=\"-132\" width=\"248\" height=\"264\" rx=\"9\" fill=\"#ffffff\"/><rect x=\"-114\" y=\"-122\" width=\"228\" height=\"244\" rx=\"5\" fill=\"#d8d8d5\"/><ellipse cx=\"0\" cy=\"0\" rx=\"70\" ry=\"70\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(349 259) rotate(0) scale(1)\"><g class=\"\"><rect x=\"-124\" y=\"-132\" width=\"248\" height=\"264\" rx=\"9\" fill=\"#ffffff\"/><rect x=\"-114\" y=\"-122\" width=\"228\" height=\"244\" rx=\"5\" fill=\"#d8d8d5\"/><ellipse cx=\"0\" cy=\"0\" rx=\"70\" ry=\"70\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(433 230) rotate(0) scale(1.12)\"><g class=\"spin\"><ellipse cx=\"0\" cy=\"0\" rx=\"145\" ry=\"145\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"66\" ry=\"66\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"72\" ry=\"72\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"78\" ry=\"78\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"84\" ry=\"84\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"90\" ry=\"90\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"96\" ry=\"96\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"102\" ry=\"102\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"108\" ry=\"108\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"114\" ry=\"114\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"120\" ry=\"120\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"126\" ry=\"126\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"132\" ry=\"132\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"138\" ry=\"138\" fill=\"none\" stroke=\"#666664\" stroke-width=\"1.2\"/><path d=\"M-117 -70Q-83 -125 -22 -134M117 70Q83 125 22 134\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"3\"/><ellipse cx=\"0\" cy=\"0\" rx=\"58\" ry=\"58\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"48\" ry=\"48\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"9\" ry=\"9\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-21 26Q0 40 21 26\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/></g></g><g transform=\"translate(139 153) rotate(0) scale(1)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(577 326) rotate(-12) scale(0.9)\"><g class=\"floaty\"><path d=\"M0 0V-45L36 -51V-8H33V-40L3 -35V0Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-8\" cy=\"0\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"25\" cy=\"-8\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(591 147) rotate(18) scale(0.65)\"><g class=\"floaty\"><path d=\"M0 0V-45L36 -51V-8H33V-40L3 -35V0Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-8\" cy=\"0\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"25\" cy=\"-8\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"360\" cy=\"410\" rx=\"234\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M164 229V348A196 57 0 0 0 556 348V229Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"360\" cy=\"229\" rx=\"196\" ry=\"59\" fill=\"#d8d8d5\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"360\" cy=\"229\" rx=\"184\" ry=\"50\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"297\" cy=\"188\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"209\" cy=\"214\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"313\" cy=\"187\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"266\" cy=\"256\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"379\" cy=\"206\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"364\" cy=\"226\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"373\" cy=\"209\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"325\" cy=\"215\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"296\" cy=\"260\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"351\" cy=\"204\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"452\" cy=\"223\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"486\" cy=\"226\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"405\" cy=\"228\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"427\" cy=\"234\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"375\" cy=\"224\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"352\" cy=\"268\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"521\" cy=\"227\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"224\" cy=\"228\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"200\" cy=\"219\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"464\" cy=\"206\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"199\" cy=\"222\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"444\" cy=\"202\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"242\" cy=\"255\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"393\" cy=\"189\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"430\" cy=\"248\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"475\" cy=\"215\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"448\" cy=\"208\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"469\" cy=\"260\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"372\" cy=\"191\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"349\" cy=\"212\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"511\" cy=\"221\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"434\" cy=\"216\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"417\" cy=\"253\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"330\" cy=\"227\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"250\" cy=\"241\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"390\" cy=\"218\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"324\" cy=\"267\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"238\" cy=\"216\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"212\" cy=\"227\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"221\" cy=\"253\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"272\" cy=\"254\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"480\" cy=\"228\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"446\" cy=\"193\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"222\" cy=\"228\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"232\" cy=\"233\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"427\" cy=\"207\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"494\" cy=\"226\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"321\" cy=\"245\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"503\" cy=\"204\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"361\" cy=\"252\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"385\" cy=\"223\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"219\" cy=\"235\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"345\" cy=\"238\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"350\" cy=\"233\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"206\" cy=\"241\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"388\" cy=\"186\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"369\" cy=\"239\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"456\" cy=\"192\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"319\" cy=\"207\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"453\" cy=\"216\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"315\" cy=\"245\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"352\" cy=\"228\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"192\" cy=\"231\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"306\" cy=\"215\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"221\" cy=\"248\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"519\" cy=\"241\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"246\" cy=\"262\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"485\" cy=\"223\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"256\" cy=\"217\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"352\" cy=\"215\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"505\" cy=\"231\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"438\" cy=\"235\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"253\" cy=\"222\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"488\" cy=\"199\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"270\" cy=\"245\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"427\" cy=\"257\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"526\" cy=\"222\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"469\" cy=\"232\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"355\" cy=\"217\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"310\" cy=\"270\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"522\" cy=\"230\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"250\" cy=\"263\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"430\" cy=\"236\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"364\" cy=\"225\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"500\" cy=\"254\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"399\" cy=\"188\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"363\" cy=\"196\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"330\" cy=\"216\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"286\" cy=\"193\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><ellipse cx=\"489\" cy=\"246\" rx=\"1\" ry=\"1\" fill=\"#191919\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(283 226) rotate(65) scale(1)\"><g class=\"floaty\"><rect x=\"-21\" y=\"-42\" width=\"42\" height=\"84\" rx=\"21\" fill=\"#ffffff\"/><path d=\"M-21 0V-21A21 21 0 0 1 21 -21V0Z\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(453 230) rotate(118) scale(1)\"><g class=\"floaty\"><rect x=\"-21\" y=\"-42\" width=\"42\" height=\"84\" rx=\"21\" fill=\"#ffffff\"/><path d=\"M-21 0V-21A21 21 0 0 1 21 -21V0Z\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(361 126) rotate(28) scale(1)\"><g class=\"floaty\"><rect x=\"-21\" y=\"-42\" width=\"42\" height=\"84\" rx=\"21\" fill=\"#ffffff\"/><path d=\"M-21 0V-21A21 21 0 0 1 21 -21V0Z\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><path d=\"M359 187V211M343 172V193\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(447 117) rotate(12) scale(0.8)\"><g class=\"floaty\"><path d=\"M0 0V-45L36 -51V-8H33V-40L3 -35V0Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-8\" cy=\"0\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"25\" cy=\"-8\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(268 151) rotate(-20) scale(0.65)\"><g class=\"floaty\"><path d=\"M0 0V-45L36 -51V-8H33V-40L3 -35V0Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-8\" cy=\"0\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"25\" cy=\"-8\" rx=\"11\" ry=\"8\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(562 389) rotate(0) scale(1.32)\"><g class=\"bob\"><path d=\"M-10 -28L-15 -5H-25M10 -28L18 -5H27\" fill=\"none\" stroke=\"#191919\" stroke-width=\"9\"/><path d=\"M-16 -66Q-30 -63 -36 -43M16 -66L36 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"6\"/><path d=\"M-19 -63Q0 -84 19 -63L25 -25H-25Z\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-96\" rx=\"29\" ry=\"29\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-29 -93Q-38 -125 0 -127Q33 -127 30 -97Q14 -99 5 -113Q-4 -92 -29 -93Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-7\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"8\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-3 -81Q2 -78 5 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(178 151) rotate(0) scale(0.7)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F5795D\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"354\" cy=\"387\" rx=\"245\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(155 324) rotate(0) scale(0.73)\"><g class=\"\"><path d=\"M-97 -133L0 -210L95 -133V0H-97Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 -210L113 -234L199 -158L95 -133Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M95 -133L199 -158V-25L95 0Z\" fill=\"#d8d8d5\" stroke=\"#191919\" stroke-width=\"2\"/><rect x=\"-68\" y=\"-105\" width=\"58\" height=\"51\" rx=\"0\" fill=\"#9BCABB\"/><path d=\"M-39 -104V-54M-68 -79H-10M18 0V-102H68V0\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"55\" cy=\"-49\" rx=\"4\" ry=\"4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M123 -112L174 -124V-66L123 -54Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M149 -118V-61\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/></g></g><g transform=\"translate(414 320) rotate(0) scale(0.83)\"><g class=\"\"><path d=\"M-97 -133L0 -210L95 -133V0H-97Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 -210L113 -234L199 -158L95 -133Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M95 -133L199 -158V-25L95 0Z\" fill=\"#d8d8d5\" stroke=\"#191919\" stroke-width=\"2\"/><rect x=\"-68\" y=\"-105\" width=\"58\" height=\"51\" rx=\"0\" fill=\"#9BCABB\"/><path d=\"M-39 -104V-54M-68 -79H-10M18 0V-102H68V0\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"55\" cy=\"-49\" rx=\"4\" ry=\"4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M123 -112L174 -124V-66L123 -54Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M149 -118V-61\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/></g></g><g transform=\"translate(290 384) rotate(0) scale(0.8)\"><g class=\"\"><path d=\"M-97 -133L0 -210L95 -133V0H-97Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 -210L113 -234L199 -158L95 -133Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M95 -133L199 -158V-25L95 0Z\" fill=\"#d8d8d5\" stroke=\"#191919\" stroke-width=\"2\"/><rect x=\"-68\" y=\"-105\" width=\"58\" height=\"51\" rx=\"0\" fill=\"#9BCABB\"/><path d=\"M-39 -104V-54M-68 -79H-10M18 0V-102H68V0\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"55\" cy=\"-49\" rx=\"4\" ry=\"4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M123 -112L174 -124V-66L123 -54Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M149 -118V-61\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/></g></g><g transform=\"translate(173 380) rotate(0) scale(1)\"><g class=\"bob\"><path d=\"M-10 -28L-15 -5H-25M10 -28L18 -5H27\" fill=\"none\" stroke=\"#191919\" stroke-width=\"9\"/><path d=\"M-16 -66Q-30 -63 -36 -43M16 -66L36 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"6\"/><path d=\"M-19 -63Q0 -84 19 -63L25 -25H-25Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-96\" rx=\"29\" ry=\"29\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-29 -93Q-38 -125 0 -127Q33 -127 30 -97Q14 -99 5 -113Q-4 -92 -29 -93Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-7\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"8\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-3 -81Q2 -78 5 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(508 389) rotate(0) scale(0.9)\"><g class=\"bob\"><path d=\"M-10 -28L-15 -5H-25M10 -28L18 -5H27\" fill=\"none\" stroke=\"#191919\" stroke-width=\"9\"/><path d=\"M-16 -66Q-30 -63 -36 -43M16 -66L36 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"6\"/><path d=\"M-19 -63Q0 -84 19 -63L25 -25H-25Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-96\" rx=\"29\" ry=\"29\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-29 -93Q-38 -125 0 -127Q33 -127 30 -97Q14 -99 5 -113Q-4 -92 -29 -93Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-7\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"8\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-3 -81Q2 -78 5 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(300 177) rotate(0) scale(1)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"105\" ry=\"105\" fill=\"none\" stroke=\"#191919\" stroke-width=\"14\"/><path d=\"M76 76L160 160\" fill=\"none\" stroke=\"#191919\" stroke-width=\"20\"/></g></g><g transform=\"translate(567 80) rotate(0) scale(0.8)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"367\" cy=\"402\" rx=\"233\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(348 229) rotate(-6) scale(1)\"><g class=\"\"><rect x=\"-190\" y=\"-143\" width=\"380\" height=\"299\" rx=\"16\" fill=\"#191919\"/><rect x=\"-196\" y=\"-150\" width=\"380\" height=\"299\" rx=\"16\" fill=\"#ffffff\"/><path d=\"M-196 -87H184\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><rect x=\"-140\" y=\"-173\" width=\"15\" height=\"48\" rx=\"7\" fill=\"#191919\"/><rect x=\"-60\" y=\"-173\" width=\"15\" height=\"48\" rx=\"7\" fill=\"#191919\"/><rect x=\"30\" y=\"-173\" width=\"15\" height=\"48\" rx=\"7\" fill=\"#191919\"/><rect x=\"110\" y=\"-173\" width=\"15\" height=\"48\" rx=\"7\" fill=\"#191919\"/><rect x=\"-166\" y=\"-61\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><rect x=\"-99\" y=\"-61\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#9BCABB\"/><rect x=\"-32\" y=\"-61\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><rect x=\"35\" y=\"-61\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><rect x=\"102\" y=\"-61\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#9BCABB\"/><rect x=\"-166\" y=\"2\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><rect x=\"-99\" y=\"2\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#9BCABB\"/><rect x=\"-32\" y=\"2\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><rect x=\"35\" y=\"2\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#9BCABB\"/><rect x=\"102\" y=\"2\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><rect x=\"-166\" y=\"65\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><rect x=\"-99\" y=\"65\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><rect x=\"-32\" y=\"65\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#9BCABB\"/><rect x=\"35\" y=\"65\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><rect x=\"102\" y=\"65\" width=\"51\" height=\"44\" rx=\"5\" fill=\"#d8d8d5\"/><path d=\"M39 21L53 35L82 7\" fill=\"none\" stroke=\"#191919\" stroke-width=\"6\"/></g></g><g transform=\"translate(533 306) rotate(0) scale(1)\"><g class=\"\"><ellipse cx=\"0\" cy=\"0\" rx=\"86\" ry=\"86\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"76\" ry=\"76\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"rotate(0)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(30)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(60)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(90)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(120)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(150)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(180)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(210)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(240)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(270)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(300)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(330)\"><g class=\"\"><path d=\"M0 -68V-59\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"\"><g class=\"spin\"><path d=\"M0 -45V0L33 18\" fill=\"none\" stroke=\"#191919\" stroke-width=\"5\"/></g></g><ellipse cx=\"0\" cy=\"0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(111 369) rotate(0) scale(1.2)\"><g class=\"bob\"><path d=\"M-10 -28L-15 -5H-25M10 -28L18 -5H27\" fill=\"none\" stroke=\"#191919\" stroke-width=\"9\"/><path d=\"M-16 -66Q-30 -63 -36 -43M16 -66L36 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"6\"/><path d=\"M-19 -63Q0 -84 19 -63L25 -25H-25Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-96\" rx=\"29\" ry=\"29\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-29 -93Q-38 -125 0 -127Q33 -127 30 -97Q14 -99 5 -113Q-4 -92 -29 -93Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-7\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"8\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-3 -81Q2 -78 5 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(590 104) rotate(0) scale(0.7)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"359\" cy=\"404\" rx=\"252\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(334 351) rotate(0) scale(1.03)\"><g class=\"\"><path d=\"M-97 -133L0 -210L95 -133V0H-97Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 -210L113 -234L199 -158L95 -133Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M95 -133L199 -158V-25L95 0Z\" fill=\"#d8d8d5\" stroke=\"#191919\" stroke-width=\"2\"/><rect x=\"-68\" y=\"-105\" width=\"58\" height=\"51\" rx=\"0\" fill=\"#9BCABB\"/><path d=\"M-39 -104V-54M-68 -79H-10M18 0V-102H68V0\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"55\" cy=\"-49\" rx=\"4\" ry=\"4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M123 -112L174 -124V-66L123 -54Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M149 -118V-61\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/></g></g><g transform=\"translate(201 378) rotate(0) scale(1.12)\"><g class=\"bob\"><path d=\"M-10 -28L-15 -5H-25M10 -28L18 -5H27\" fill=\"none\" stroke=\"#191919\" stroke-width=\"9\"/><path d=\"M-16 -66Q-30 -63 -36 -43M16 -66L36 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"6\"/><path d=\"M-19 -63Q0 -84 19 -63L25 -25H-25Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-96\" rx=\"29\" ry=\"29\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-29 -93Q-38 -125 0 -127Q33 -127 30 -97Q14 -99 5 -113Q-4 -92 -29 -93Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-7\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"8\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-3 -81Q2 -78 5 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(489 410) rotate(0) scale(1.1)\"><g class=\"bob\"><path d=\"M-10 -28L-15 -5H-25M10 -28L18 -5H27\" fill=\"none\" stroke=\"#191919\" stroke-width=\"9\"/><path d=\"M-16 -66Q-30 -63 -36 -43M16 -66L36 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"6\"/><path d=\"M-19 -63Q0 -84 19 -63L25 -25H-25Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-96\" rx=\"29\" ry=\"29\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-29 -93Q-38 -125 0 -127Q33 -127 30 -97Q14 -99 5 -113Q-4 -92 -29 -93Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-7\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"8\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-3 -81Q2 -78 5 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(594 340) rotate(0) scale(0.83)\"><g class=\"bob\"><path d=\"M-10 -28L-15 -5H-25M10 -28L18 -5H27\" fill=\"none\" stroke=\"#191919\" stroke-width=\"9\"/><path d=\"M-16 -66Q-30 -63 -36 -43M16 -66L36 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"6\"/><path d=\"M-19 -63Q0 -84 19 -63L25 -25H-25Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-96\" rx=\"29\" ry=\"29\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-29 -93Q-38 -125 0 -127Q33 -127 30 -97Q14 -99 5 -113Q-4 -92 -29 -93Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-7\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"8\" cy=\"-90\" rx=\"2\" ry=\"2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-3 -81Q2 -78 5 -82\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(200 149) rotate(-8) scale(0.92)\"><g class=\"floaty\"><path d=\"M-93 -65H93Q116 -65 116 -42V25Q116 48 93 48H34L2 85V48H-93Q-116 48 -116 25V-42Q-116 -65 -93 -65Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(-65 -7) rotate(0) scale(0.86)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(0 -7) rotate(0) scale(0.86)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(65 -7) rotate(0) scale(0.86)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></g></g><g transform=\"translate(548 127) rotate(0) scale(0.74)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#9BCABB\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M274 133L191 369H578L413 119Z\" fill=\"#fff5ce\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(341 120) rotate(-9) scale(0.94)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"125\" ry=\"33\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"125\" ry=\"31\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-72 -15A72 72 0 0 1 72 -15Q0 15 -72 -15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"9.0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(376 292) rotate(18) scale(0.79)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(543 122) rotate(0) scale(0.85)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(136 200) rotate(0) scale(0.55)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"354\" cy=\"406\" rx=\"186\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(347 297) rotate(6) scale(1.05)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(235 111) rotate(-23) scale(1)\"><g class=\"bob\"><rect x=\"-22\" y=\"-76\" width=\"44\" height=\"58\" rx=\"18\" fill=\"#191919\"/><rect x=\"-41\" y=\"-30\" width=\"82\" height=\"42\" rx=\"5\" fill=\"#ffffff\"/><path d=\"M-18 12V67L-7 85H7L18 67V12Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(283 214) rotate(0) scale(1)\"><g class=\"bob\"><path d=\"M0 -22Q-32 21 0 24Q32 21 0 -22Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(519 129) rotate(-29) scale(0.85)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"11\" rx=\"102\" ry=\"63\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"102\" ry=\"63\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-98 -15Q0 -37 98 -15V15Q0 -7 -98 15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(585 269) rotate(0) scale(0.94)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(125 218) rotate(0) scale(0.63)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(360 84) rotate(-9) scale(0.73)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"125\" ry=\"33\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"125\" ry=\"31\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-72 -15A72 72 0 0 1 72 -15Q0 15 -72 -15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"9.0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(369 223) rotate(12) scale(0.78)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(204 174) rotate(0) scale(1)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(504 199) rotate(0) scale(0.6)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(106 374) rotate(-30) scale(0.37)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(232 395) rotate(-16) scale(0.37)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(358 374) rotate(-2) scale(0.37)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(484 395) rotate(12) scale(0.37)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(610 374) rotate(26) scale(0.37)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M269 404Q304 292 246 206M276 351Q185 342 160 287Q259 286 276 351Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M275 362Q316 305 379 313Q341 371 275 362Z\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(246 206) rotate(0) scale(1)\"><g class=\"breatheArt\"><g transform=\"rotate(0)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(15)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(90)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(105)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(120)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(135)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(150)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(165)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(180)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(195)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(210)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(225)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(240)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(255)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(270)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(285)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(300)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(315)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(330)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"rotate(345)\"><g class=\"\"><path d=\"M0 0V-97M-14 -107L0 -95L14 -107M0 -95V-113\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><ellipse cx=\"0\" cy=\"0\" rx=\"23\" ry=\"23\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(378 133.0) rotate(-143) scale(0.85)\"><g class=\"floaty\"><path d=\"M0 0V51M-18 -14L0 0L18 -14M0 -23V0\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"51\" rx=\"4\" ry=\"4\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(414 193.92131878251055) rotate(-132) scale(0.85)\"><g class=\"floaty\"><path d=\"M0 0V51M-18 -14L0 0L18 -14M0 -23V0\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"51\" rx=\"4\" ry=\"4\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(450 139.18649716531272) rotate(-121) scale(0.85)\"><g class=\"floaty\"><path d=\"M0 0V51M-18 -14L0 0L18 -14M0 -23V0\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"51\" rx=\"4\" ry=\"4\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(486 72.70691363171304) rotate(-110) scale(0.85)\"><g class=\"floaty\"><path d=\"M0 0V51M-18 -14L0 0L18 -14M0 -23V0\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"51\" rx=\"4\" ry=\"4\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(522 120.69080202387613) rotate(-99) scale(0.85)\"><g class=\"floaty\"><path d=\"M0 0V51M-18 -14L0 0L18 -14M0 -23V0\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"51\" rx=\"4\" ry=\"4\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(558 192.04309999392066) rotate(-88) scale(0.85)\"><g class=\"floaty\"><path d=\"M0 0V51M-18 -14L0 0L18 -14M0 -23V0\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"51\" rx=\"4\" ry=\"4\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(594 151.3049639582701) rotate(-77) scale(0.85)\"><g class=\"floaty\"><path d=\"M0 0V51M-18 -14L0 0L18 -14M0 -23V0\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"51\" rx=\"4\" ry=\"4\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><path d=\"M89 405H636\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(548 279) rotate(0) scale(0.74)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"360\" cy=\"404\" rx=\"175\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M351 398L357 117H363L369 398Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M360 352L210 197\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/><path d=\"M360 352L488 199\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/><path d=\"M360 352L296 112\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/><path d=\"M360 352L408 92\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/><path d=\"M360 352L350 211\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/><path d=\"M360 352L252 288\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/><path d=\"M360 352L456 287\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/><g transform=\"translate(210 197) rotate(-45) scale(1)\"><g class=\"bob\"><path d=\"M0 66Q-95 7 0 -76Q95 7 0 66Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-9 13H9\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(488 199) rotate(32) scale(1)\"><g class=\"bob\"><path d=\"M0 66Q-95 7 0 -76Q95 7 0 66Z\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-9 9Q0 19 9 9\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(296 112) rotate(-24) scale(1)\"><g class=\"bob\"><path d=\"M0 66Q-95 7 0 -76Q95 7 0 66Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-9 9Q0 19 9 9\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(408 92) rotate(23) scale(1)\"><g class=\"bob\"><path d=\"M0 66Q-95 7 0 -76Q95 7 0 66Z\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-9 13H9\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(350 211) rotate(0) scale(1)\"><g class=\"bob\"><path d=\"M0 66Q-95 7 0 -76Q95 7 0 66Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-9 9Q0 19 9 9\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(252 288) rotate(-45) scale(1)\"><g class=\"bob\"><path d=\"M0 66Q-95 7 0 -76Q95 7 0 66Z\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-9 9Q0 19 9 9\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(456 287) rotate(40) scale(1)\"><g class=\"bob\"><path d=\"M0 66Q-95 7 0 -76Q95 7 0 66Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"12\" cy=\"-9\" rx=\"3\" ry=\"3\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-9 13H9\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(564 143) rotate(0) scale(0.8)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(151 305) rotate(0) scale(0.6)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"362\" cy=\"409\" rx=\"192\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><rect x=\"282\" y=\"195\" width=\"156\" height=\"141\" rx=\"45\" fill=\"#ffffff\"/><rect x=\"296\" y=\"302\" width=\"128\" height=\"28\" rx=\"9\" fill=\"#2353F5\"/><path d=\"M310 333V386H275V404H345V336M405 333V386H441V404H372V336\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M284 218L211 177L190 214L282 289M436 218L508 164L532 193L439 283\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"201\" cy=\"183\" rx=\"24\" ry=\"24\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"519\" cy=\"172\" rx=\"24\" ry=\"24\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"360\" cy=\"149\" rx=\"103\" ry=\"103\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><rect x=\"264\" y=\"121\" width=\"21\" height=\"65\" rx=\"10\" fill=\"#2353F5\"/><rect x=\"437\" y=\"121\" width=\"21\" height=\"65\" rx=\"10\" fill=\"#2353F5\"/><rect x=\"282\" y=\"89\" width=\"156\" height=\"124\" rx=\"56\" fill=\"#191919\"/><ellipse cx=\"337\" cy=\"148\" rx=\"5\" ry=\"14\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"383\" cy=\"148\" rx=\"5\" ry=\"14\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><rect x=\"329\" y=\"264\" width=\"62\" height=\"23\" rx=\"6\" fill=\"#d8d8d5\"/><g transform=\"translate(172 103) rotate(-13) scale(0.95)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"57\" ry=\"57\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"47\" ry=\"47\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/><g transform=\"translate(0 0) rotate(0) scale(1)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></g></g><g transform=\"translate(547 81) rotate(0) scale(0.8)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#2353F5\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(176 315) rotate(0) scale(0.7)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>"],boards=["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(118 112) rotate(-9) scale(0.76)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"125\" ry=\"33\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"125\" ry=\"31\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-72 -15A72 72 0 0 1 72 -15Q0 15 -72 -15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"9.0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><path d=\"M34 154H115M24 179H155M40 210H100\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(534 178) rotate(0) scale(0.9)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(214 112) rotate(-9) scale(0.76)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"125\" ry=\"33\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"125\" ry=\"31\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-72 -15A72 72 0 0 1 72 -15Q0 15 -72 -15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"9.0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><path d=\"M34 154H115M24 179H155M40 210H100\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(534 178) rotate(0) scale(0.9)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(360 112) rotate(-9) scale(0.76)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"125\" ry=\"33\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"125\" ry=\"31\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-72 -15A72 72 0 0 1 72 -15Q0 15 -72 -15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"9.0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><ellipse cx=\"355\" cy=\"391\" rx=\"184\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(354 228) rotate(14) scale(0.84)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(420 78) rotate(-9) scale(0.76)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"125\" ry=\"33\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"125\" ry=\"31\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-72 -15A72 72 0 0 1 72 -15Q0 15 -72 -15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"9.0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><ellipse cx=\"355\" cy=\"391\" rx=\"184\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(354 300) rotate(14) scale(0.84)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><path d=\"M184 314L144 287M184 340H125M530 276L562 232M540 314L592 299\" fill=\"none\" stroke=\"#191919\" stroke-width=\"4\"/></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"355\" cy=\"391\" rx=\"184\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(354 300) rotate(-4) scale(0.84)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(229 114) rotate(-34) scale(0.9)\"><g class=\"bob\"><rect x=\"-22\" y=\"-76\" width=\"44\" height=\"58\" rx=\"18\" fill=\"#191919\"/><rect x=\"-41\" y=\"-30\" width=\"82\" height=\"42\" rx=\"5\" fill=\"#ffffff\"/><path d=\"M-18 12V67L-7 85H7L18 67V12Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(297 198) rotate(0) scale(1)\"><g class=\"bob\"><path d=\"M0 -22Q-32 21 0 24Q32 21 0 -22Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"355\" cy=\"391\" rx=\"184\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(354 300) rotate(-4) scale(0.84)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(229 114) rotate(-34) scale(0.9)\"><g class=\"bob\"><rect x=\"-22\" y=\"-76\" width=\"44\" height=\"58\" rx=\"18\" fill=\"#191919\"/><rect x=\"-41\" y=\"-30\" width=\"82\" height=\"42\" rx=\"5\" fill=\"#ffffff\"/><path d=\"M-18 12V67L-7 85H7L18 67V12Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(297 240) rotate(0) scale(1)\"><g class=\"bob\"><path d=\"M0 -22Q-32 21 0 24Q32 21 0 -22Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(545 103) rotate(-29) scale(0.85)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"11\" rx=\"102\" ry=\"63\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"102\" ry=\"63\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-98 -15Q0 -37 98 -15V15Q0 -7 -98 15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"355\" cy=\"391\" rx=\"184\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(354 300) rotate(-4) scale(0.84)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(229 114) rotate(-34) scale(0.9)\"><g class=\"bob\"><rect x=\"-22\" y=\"-76\" width=\"44\" height=\"58\" rx=\"18\" fill=\"#191919\"/><rect x=\"-41\" y=\"-30\" width=\"82\" height=\"42\" rx=\"5\" fill=\"#ffffff\"/><path d=\"M-18 12V67L-7 85H7L18 67V12Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(297 282) rotate(0) scale(1)\"><g class=\"bob\"><path d=\"M0 -22Q-32 21 0 24Q32 21 0 -22Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(500 167) rotate(-29) scale(0.85)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"11\" rx=\"102\" ry=\"63\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"102\" ry=\"63\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-98 -15Q0 -37 98 -15V15Q0 -7 -98 15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"355\" cy=\"391\" rx=\"184\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(354 300) rotate(-4) scale(0.84)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(455 231) rotate(-29) scale(0.85)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"11\" rx=\"102\" ry=\"63\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"102\" ry=\"63\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-98 -15Q0 -37 98 -15V15Q0 -7 -98 15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(182 226) rotate(0) scale(0.99)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(498 257) rotate(0) scale(0.86)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(450 78) rotate(-9) scale(0.76)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"125\" ry=\"33\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"125\" ry=\"31\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-72 -15A72 72 0 0 1 72 -15Q0 15 -72 -15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"9.0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><ellipse cx=\"355\" cy=\"391\" rx=\"184\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(354 290) rotate(-4) scale(0.84)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(182 226) rotate(0) scale(0.99)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(498 257) rotate(0) scale(0.86)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(360 78) rotate(-9) scale(0.76)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"125\" ry=\"33\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"125\" ry=\"31\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-72 -15A72 72 0 0 1 72 -15Q0 15 -72 -15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"9.0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><ellipse cx=\"355\" cy=\"391\" rx=\"184\" ry=\"14\" fill=\"#d8d8d5\" stroke=\"none\" stroke-width=\"2\"/><g transform=\"translate(354 217) rotate(-4) scale(0.84)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(182 226) rotate(0) scale(0.99)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(498 257) rotate(0) scale(0.86)\"><g class=\"wink\"><path d=\"M0 -32 Q2 -2 23 0 Q2 2 0 32 Q-2 2 -23 0 Q-2 -2 0 -32Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 480\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M0 364H720M0 347H720M41 347V265H94V347M109 347V303H167V347M569 347V237H591V220H613V347M624 347V293H672V347\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M0 393H720M64 415H231M433 418H597M225 440H472\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><g transform=\"translate(610 78) rotate(-9) scale(0.76)\"><g class=\"floaty\"><ellipse cx=\"0\" cy=\"0\" rx=\"125\" ry=\"33\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"125\" ry=\"31\" fill=\"#ffffff\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-72 -15A72 72 0 0 1 72 -15Q0 15 -72 -15Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"9.0\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"32\" cy=\"4.52\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"-0.2400000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"100\" cy=\"-5.000000000000002\" rx=\"5\" ry=\"5\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(93 390) rotate(-30) scale(0.38)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(225 409) rotate(-15) scale(0.38)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(357 390) rotate(0) scale(0.38)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(489 409) rotate(15) scale(0.38)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g><g transform=\"translate(621 390) rotate(30) scale(0.38)\"><g class=\"floaty\"><path d=\"M-164 -13Q-5 42 86 -78Q103 -101 113 -132L136 -133L141 -100Q189 21 56 86Q-86 146 -164 -13Z\" fill=\"#F6CB55\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M-152 -3Q84 104 128 -111M-155 -6Q-77 95 37 79M113 -132L111 -152L139 -157L136 -133Z\" fill=\"none\" stroke=\"#191919\" stroke-width=\"2\"/><path d=\"M110 -132L105 -155L136 -160L140 -133Z M-161 -18L-174 -15L-166 0L-155 -5Z\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-96\" cy=\"32\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-72\" cy=\"49\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"-34\" cy=\"30\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"19\" cy=\"65\" rx=\"7\" ry=\"5.6000000000000005\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"28\" rx=\"5\" ry=\"4.0\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"12\" rx=\"8\" ry=\"6.4\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"106\" cy=\"-34\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"126\" cy=\"-26\" rx=\"4\" ry=\"3.2\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/><ellipse cx=\"112\" cy=\"-76\" rx=\"6\" ry=\"4.800000000000001\" fill=\"#191919\" stroke=\"#191919\" stroke-width=\"2\"/></g></g></svg>"]
const editorial=[
 {line:'이 골목을 먼저 걸은 사람은 어떤 노래를 들었을까?',topic:'Location × Music',focus:'앱에서의 발견을 전시장까지',tags:[['DROP','장소에 곡과 사연 남기기'],['DIG','핀 근처에서 발굴하기'],['INNER','취향과 기록 돌아보기']],
 notes:[['핀을 누르면','멀리서는 위치만, 가까이에서는 음악과 코멘트까지.'],['기록 기준','서로 다른 곡 5개 이상을 발굴하면 장르별 비중과 칭호가 열립니다.'],['관람 동선','티저 영상 → 모래 속 캡슐 찾기 → QR로 앱과 웹 체험']],
 work:[['기획과 제작의 경계','Da Capo 세 명이 발굴 규칙과 서비스 흐름을 함께 정했습니다. 저는 지도에서 곡을 찾고 기록으로 이어지는 화면의 와이어프레임을 만들었습니다. iOS 개발은 팀장이 맡았습니다.'],['전시 공간과 운영','원형 발굴대를 중심으로 영상과 체험 안내 패널을 배치했습니다. 팀 노션에 작업 일정과 담당자를 정리하고, 기자재 조사와 지출 기록을 맡았습니다.'],['공개 순서에 맞춘 홍보','첫 티저에서는 음악을 ‘묻는다’는 행동에 호기심을 유도했습니다. 이후 3분할 피드로 서비스 사용법을 설명하고, 9분할 포스터와 체험 안내로 전시 방문에 필요한 정보를 전했습니다.']],
 end:'9월 25일 iOS 출시 · 11월 26–29일 경기아트센터 전시'},
 {line:'이 방, 아직 비어 있나요?',topic:'Campus × Housing',focus:'두 사용자의 시간을 맞추는 기획',tags:[['학생','조건에 맞는 공실 찾기'],['집주인','방문 가능 시간 등록'],['입주자','거주 경험 공유하기']],
 notes:[['조사 기간','2025. 07. 01 – 07. 06 · 대학생 48명 응답'],['예약 순서','공실 확인 → 거주민 후기 → 시간 선택 → 집주인 채팅'],['초기 운영안','지역별 5명씩, 1기 약 30명의 서포터즈 모집을 제안했습니다.']],
 work:[['입주 전과 후를 연결한 이유','방을 구할 때는 상세한 후기가 필요하지만, 정작 후기를 남길 때는 방 찾기가 끝난 상태입니다. 입주 뒤에도 돌아올 이유로 계약 FAQ와 지역 생활 정보 공유를 제안했습니다.'],['양쪽의 참여를 유도하는 방법','학생에게는 친구 초대 포인트와 리뷰 작성 리워드를, 집주인과 소상공인에게는 초기 6개월 무료 홍보를 제안했습니다. 매물과 후기를 함께 확보하기 위한 운영안입니다.'],['성과를 판단할 기준','첫해에는 월 100명 가입을 목표로 두고, 1학기 리뷰 500건과 2학기 200건을 별도로 설정했습니다. 가입 이후 실제로 다음 학생에게 도움이 될 정보가 쌓이는지 확인하기 위한 목표입니다.']],
 end:'NeoBrick · 서비스 설계와 초기 마케팅 제안까지 진행'},
 {line:'기미 케어를 바나나 구조 작전으로 보여준다면?',topic:'FOOH × Storyboard',focus:'관심과 이해를 따로 확인했습니다',tags:[['설문','표현에 대한 첫 반응'],['콘티','제품별 동작 설계'],['시안 테스트','메시지 전달 확인']],
 notes:[['장면의 역할','한강이라는 익숙한 공간에 비현실적인 크기의 바나나를 떨어뜨려 시선을 끕니다.'],['두 제품의 동사','앰플은 한 방울씩 떨어뜨리고, 쿠션은 여러 번 두드립니다.'],['시안 테스트','15명 중 15명이 제품 기능과 광고 메시지를 이해했다고 답했습니다.']],
 work:[['소재를 고른 기준','바나나의 갈색 반점은 멀리서도 알아보기 쉽고, 노란 껍질과 대비가 큽니다. 짧은 노출 시간 안에 변화를 알아차릴 수 있는 소재로 골랐습니다.'],['64건의 설문과 15명의 테스트','설문에서는 ‘개조’라는 표현의 흥미도와 검색·구매 의향을 물었습니다. 별도 테스트에서는 기미 케어에 관심 있는 20대 여성에게 종이 콘티를 보여주고 두 제품의 역할을 구분할 수 있는지 확인했습니다.'],['최종 산출물','지듀-잇 팀과 함께 조사 결과와 장면별 연출을 11컷의 스토리보드와 제안서로 정리했습니다. 아래 작업 자료에서 원본 콘티와 상장을 볼 수 있습니다.']],
 end:'2025. 05. 09 · 이지듀 가상옥외광고 공모전 광고 기획 부문 대상'},
 {line:'미션을 끝낸 아이는 내일도 워크북을 열까?',topic:'Kids × Interaction',focus:'아이의 선택이 다음 화면에 남도록',tags:[['미션','호흡과 집중 연습'],['기록','기분을 잎으로 남기기'],['보상','원하는 아바타 선택']],
 notes:[['피드백','막대가 호흡 시간을 안내하고, 흩어지는 씨앗이 날숨을 보여줍니다.'],['다시 찾기','기분 선택 → 이유 기록 → 홈의 나무에서 지난 잎 열기'],['보상 흐름','미션 완료 → 코인 획득 → 상점에서 의상 선택 → 마이페이지 확인']],
 work:[['아이의 답에서 얻은 단서','상점이 없어도 미션을 하겠느냐는 질문에 한 참여자는 활동 자체가 도움이 돼 계속할 것 같다고 답했습니다. 아이템을 얻는 재미와 함께 미션 중에도 반응이 바로 보이도록 구성했습니다.'],['개인 제안과 팀의 최종안','저는 같은 모양을 짝짓는 카드 스왑을 제안했습니다. 팀은 언어 바꾸기 카드 게임을 최종안에 담았습니다. 규칙을 먼저 익힌 뒤 제한 시간을 2분, 1분 40초, 50초로 줄여 세 단계의 난이도를 만들었습니다.'],['프로토타입에서 확인할 것','팀원과 함께 미션 선택부터 기록과 보상까지 Figma로 연결하고 개선 전후를 발표자료로 정리했습니다. 아이가 다음 날 스스로 돌아오는지는 후속 관찰이 필요한 부분입니다.']],
 end:'FOCUS · REMIND ME Figma 프로토타입 및 UX 개선 발표자료'}
]
function credits(d){
 return '<section class="credits"><div><small>(My contribution)</small><h2>'+d.focus+'</h2></div><div>'+d.work.map(([h,p],i)=>'<details '+(!i?'open':'')+'><summary><span>'+number(i+1)+'</span>'+h+'</summary><p>'+p+'</p></details>').join('')+'</div><div class="conclusion"><small>(Outcome)</small><h3>'+d.end+'</h3></div></section>'
}

const journeys=[
 {title:'음악을 찾으러 걸어갈 이유',stats:[['156','건','음악 묻기'],['114','건','음악 발굴']],note:'11월 26일–29일 전시 기간에 앱 전체에서 기록한 횟수입니다. 전시장 방문 인원과는 별개입니다.',
 steps:[
 ['Outer','곡보다 장소를 먼저 보여줍니다.','제가 만든 와이어프레임에서는 음악이 남겨진 곳에 핀을 표시했습니다. 핀에 가까워져야 곡과 한 줄의 사연이 열리도록 팀과 함께 규칙을 정했습니다.',digAssets.outer,digAssets.song],
 ['Inner','다섯 곡이 모이면 취향이 보입니다.','한 번의 산책이 다음 탐색으로 이어지도록, 발굴한 음악을 모아 내 취향을 돌아보는 공간을 만들었습니다. 마음에 드는 곡은 플레이리스트에 모아 다시 들을 수 있습니다.',digAssets.taste,digAssets.play],
 ['Exhibition','화면 속 발굴을 손으로 옮겼습니다.','경기아트센터 전시장에는 모래 속 캡슐을 찾는 발굴대를 두고 앱과 웹사이트를 체험할 수 있게 구성했습니다. 전시 전에는 인스타그램 티저와 체험 안내를 만들고, 팀 노션에서 기자재와 지출 내역을 관리했습니다.',digAssets.team]],
 demo:'핀에 가까이 가면?',hint:'지도를 대신하는 선 위에서 점을 움직여 보세요. 핀 근처에 도착하면 노래가 열립니다.'},
 {title:'방을 보러 가기까지, 두 사람의 시간',stats:[['48','명','대학생 설문'],['6','명','안성 지역 집주인 인터뷰']],note:'학생에게는 공실 확인이 가장 어려웠습니다. 집주인에게는 학기 초에 쏟아지는 문의와 방문 일정 조율이 부담이었습니다.',
 steps:[
 ['Search','방을 찾는 첫 조건은 공실입니다.','학생들은 학교 커뮤니티와 지인을 통해 방을 찾고 있었습니다. 여러 곳에 전화하기 전에 공실과 원하는 조건을 확인할 수 있도록 검색 순서를 잡았습니다.',0],
 ['Visit','사진 다음에는 살아 본 사람의 말이 필요합니다.','매물 상세에서 거주민 후기를 읽고 집주인이 열어 둔 시간을 선택할 수 있게 했습니다. 예약 후 궁금한 내용은 해당 매물의 채팅으로 이어집니다.',1],
 ['Growth','첫 후기는 어디서 나올까요?','후기가 없는 서비스가 첫 사용자에게 신뢰를 얻으려면 지역을 잘 아는 사람이 필요합니다. 각 학교 주변에 사는 대학생이 직접 자취 정보를 만들고 공유하는 서포터즈를 제안했습니다.',2]],
 demo:'방문 시간을 골라 보세요.',hint:'집주인이 열어 둔 시간만 선택할 수 있습니다. 실제 예약은 전송되지 않습니다.'},
 {title:'‘#개조’라는 단어가 눈길을 끌었을까?',stats:[['84.91','%','흥미와 독창성을 느낀 응답'],['77.36','%','제품 검색 또는 구매 의향']],note:'전체 설문 64건 중 여성 응답자 53명을 기준으로 집계했습니다. 두 번째 수치는 광고를 본 뒤의 의향을 물은 결과입니다.',
 steps:[
 ['Scene 01–03','한강에 거대한 바나나가 떨어집니다.','UFO에서 떨어진 바나나가 한강에 착륙합니다. 제품이 나오기 전에 갈색 반점을 먼저 보여줘 관객이 구조 대상을 알아볼 수 있도록 했습니다.','works/easydew/arrival.webp'],
 ['Scene 04–09','앰플은 떨어지고, 퍼프는 두드립니다.','앰플과 쿠션이 동시에 등장하면 어느 제품이 무엇을 바꾸는지 구분하기 어렵습니다. 앰플이 닿은 뒤에도 반점을 일부 남겨 퍼프가 등장할 이유를 만들었습니다.','works/easydew/care.webp'],
 ['Scene 10–11','구조가 끝나자 다음 바나나가 나타납니다.','마지막에는 갈변한 바나나들이 몰려옵니다. 20대 여성 15명에게 종이 시안을 보여준 결과, 15명 모두 제품 기능과 광고 메시지를 이해했다고 답했습니다. 최종 기획안은 광고 기획 부문 대상을 받았습니다.','works/easydew/ending.webp']],
 demo:'11컷을 한 장면씩 돌려 보세요.',hint:'장면을 누르거나 슬라이더를 움직여 보세요. 11컷의 원본 콘티를 일러스트로 재구성했습니다.'},
 {title:'다음 미션을 열고 싶은 순간',stats:[['1','주','홈에서 보는 미션 단위'],['3','단계','언어 바꾸기 카드 게임']],note:'어린이 체험 인터뷰에서는 미션 자체가 도움이 된다는 의견과 아이템을 모으는 재미가 함께 나왔습니다. 활동 중의 반응과 완료 후의 보상을 나눠 설계했습니다.',
 steps:[
 ['Breathe','숨이 눈에 보인다면?','들숨과 날숨의 길이를 글로 설명하면 활동 도중에 아이가 안내문을 다시 읽어야 합니다. 민들레를 불어 본 경험을 떠올리며 움직임을 따라가도록 구성했습니다.','works/focus/breathe.jpg'],
 ['Reflect','오늘의 기분이 나무에 남습니다.','기분에 맞는 나뭇잎을 고르고 이유를 적으면 홈의 나무에 잎이 하나 더 달립니다. 이전 잎을 선택하면 그날의 이야기를 다시 볼 수 있습니다.','works/focus/tree.jpg'],
 ['Reward','코인을 모은 다음에는요?','코인을 쓸 때 아이가 직접 선택할 수 있는 대상을 고민했습니다. 직업별 의상을 고르면 아바타의 옷이 바뀌고, 마이페이지에서도 그 모습을 확인할 수 있습니다.','works/focus/shop.jpg']],
 demo:'한 번의 호흡을 따라가 보세요.',hint:'워크북의 마음숨결 미션을 간단히 재구성했습니다. 원의 크기가 호흡의 순서를 알려 줍니다.'}
]
function journey(id,signal){
 const root=$('#journey'),data=journeys[id],q=s=>root.querySelector(s)
 const on=(el,key,fn)=>el.addEventListener(key,fn,{signal})
 book.style.setProperty('--tone',id===2?'#00aa77':accents[works[id][0]])
 const ed=editorial[id],panel=(s,i)=>drawings[id*3+i]
 root.className='journey j'+id
 const captions=[['지도','취향','전시'],['공실 찾기','방문 예약','거주 후기'],['등장','구조','반전'],['마음숨결','감정 나무','아바타']]
 const numbers='<section class="numbers"><div><small>('+['App activity','Field research','Survey','Workbook'][id]+')</small><h2>'+data.title+'</h2><p>'+data.note+'</p></div><div class="figures">'+data.stats.map(([v,u,l])=>'<div><strong>'+v+'</strong><b>'+u+'</b><p>'+l+'</p></div>').join('')+'</div></section>'
 const sheet=(s,i)=>'<div class="shot" aria-hidden="'+(i!==0)+'">'+panel(s,i)+'</div>'
 const controls='<div class="jump">'+captions[id].map((t,i)=>'<button aria-pressed="'+(i===0)+'">'+number(i+1)+'　'+t+'</button>').join('')+'</div>'
 const text=([tag,h,p],i)=>'<section><small>('+tag+')</small><h2>'+h+'</h2><p>'+p+'</p></section>'
 const plate='<button class="stagebox" aria-label="그림을 눌러 다음 장면 보기">'+data.steps.map(sheet).join('')+'</button>'
 const series='<div class="sequence"><div class="visual">'+plate+controls+'</div><div class="chapters">'+data.steps.map(text).join('')+'</div></div>'
 const tasks='<section class="tasks"><small>(Workbook)</small><h2>미션이 끝난 뒤에도 남는 것</h2><div class="task-list">'+data.steps.map((s,i)=>'<button class="task" aria-pressed="'+(i===0)+'"><span class="shot" aria-hidden="false">'+panel(s,i)+'</span>'+captions[id][i]+'</button>').join('')+'</div><div class="chapters">'+data.steps.map(text).join('')+'</div></section>'
 const demo='<section class="try"><div><small>('+['On the map','Booking','Storyboard','Try it'][id]+')</small><h2>'+data.demo+'</h2><p>'+data.hint+'</p>'+(id===2?'<p class="cut-note" aria-live="polite"></p><button id="dew-example" type="button" aria-label="앰플과 쿠션 제품 이미지 확대 또는 축소" aria-pressed="false"></button><p class="photo-note">제품 이미지는 제안서의 패키지를 참고한 AI 시각화입니다.</p>':'')+'</div><div class="lab"></div></section>'
 const contribution=credits(ed)
 const award='<div class="prize"><small>(Award)</small><h2>대웅제약 이지듀 FOOH 공모전<br>광고 기획 부문 대상</h2><span>2025. 05. 09</span></div>'
 const sections=[demo+series+numbers+contribution,numbers+series+demo+contribution,award+demo+numbers+contribution,tasks+demo+contribution]
 root.innerHTML='<div class="meter"></div>'+sections[id]
 const chapters=[...root.querySelectorAll('.chapters section')],buttons=root.querySelectorAll(id===3?'.task':'.jump button'),shots=root.querySelectorAll('.shot')
 let current=-1,frame=0
 function activate(i){
  if(i===current)return
  current=i
  chapters.forEach((c,k)=>{
   c.classList.toggle('chosen',k===i)
   if(id!==3)shots[k].setAttribute('aria-hidden',k!==i)
   buttons[k].setAttribute('aria-pressed',i===k)
  })
 }
 const anchor=()=>matchMedia('(max-width:760px)').matches?innerHeight*.74:innerHeight*.52
 function update(){
  frame=0
  if(id===0){
   const distance=chapters.map(c=>{const r=c.getBoundingClientRect();return Math.abs(r.top+r.height/2-anchor())})
   activate(distance.indexOf(Math.min(...distance)))
  }
  q('.meter').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,book.offsetHeight-innerHeight)))+')'
 }
 function select(i){
  if(id!==0)return activate(i)
  const r=chapters[i].getBoundingClientRect()
  scrollBy({top:r.top+r.height/2-anchor(),behavior:reduced()?'instant':'smooth'})
 }
 function request(){if(!frame)frame=requestAnimationFrame(update)}
 if(id!==2){
  activate(0)
  buttons.forEach((b,i)=>on(b,'click',()=>select(i)))
  if(id!==3)on(q('.stagebox'),'click',()=>select((current+1)%3))
 }
 function tilt(el){
  on(el,'pointermove',e=>{
   if(reduced()||e.pointerType==='touch')return
   const r=el.getBoundingClientRect()
   el.style.setProperty('--x',((e.clientX-r.left)/r.width-.5)*16+'deg')
   el.style.setProperty('--y',((e.clientY-r.top)/r.height-.5)*-14+'deg')
  })
  on(el,'pointerleave',()=>{el.style.setProperty('--x','0deg');el.style.setProperty('--y','0deg')})
 }
 root.querySelectorAll('.stagebox,.task').forEach(tilt)
 on(window,'scroll',request);on(window,'resize',request);update()
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return
  e.target.classList.add('seen');io.unobserve(e.target)
  if(!reduced())e.target.querySelectorAll('strong').forEach(el=>{
   const end=el.textContent,start=performance.now()
   function count(now){if(signal.aborted)return
    const p=Math.min(1,(now-start)/900)
    el.textContent=p===1?end:(Number(end)*(1-(1-p)**3)).toFixed(end.includes('.')?2:0)
    if(p<1)requestAnimationFrame(count)}
   requestAnimationFrame(count)
  })
 }),{threshold:.12})
 if(id!==3)io.observe(q('.numbers'));io.observe(q('.try'))
 signal.addEventListener('abort',()=>{io.disconnect();cancelAnimationFrame(frame)})
 const lab=q('.lab')
 const range=(max,label)=>'<input type="range" min="0" max="'+max+'" value="0" aria-label="'+label+'"><output></output>'
 if(id===0){
  lab.innerHTML='<div class="mapline"><i></i><b>?</b></div>'+range(100,'음악 핀에 다가가기')
  function move(){const v=+q('input').value,found=v>=80
   q('.mapline i').style.left=v+'%';lab.classList.toggle('found',found)
   q('.mapline b').textContent=found?'♫':'?'
   q('output').textContent=found?'발굴 완료　♫　산책길에 남긴 한 곡':'반경 밖　·　아직 곡이 숨겨져 있어요'}
  const line=q('.mapline')
  function seek(e){
   const r=line.getBoundingClientRect()
   q('input').value=Math.min(100,Math.max(0,Math.round(100*(e.clientX-r.left)/r.width)))
   move()
  }
  on(line,'pointerdown',e=>{line.setPointerCapture(e.pointerId);seek(e)})
  on(line,'pointermove',e=>{if(line.hasPointerCapture(e.pointerId))seek(e)})
  on(q('input'),'input',move);move()
 }else if(id===1){
  lab.innerHTML='<div class="times">'+['10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30','14:00'].map((t,i)=>'<button aria-pressed="false" '+([0,4,7].includes(i)?'disabled':'')+'>'+t+'</button>').join('')+'</div><output>방문 희망 시간 선택</output>'
  const times=root.querySelectorAll('.times button')
  times.forEach(b=>on(b,'click',()=>{times.forEach(t=>t.setAttribute('aria-pressed',t===b));q('output').textContent=b.textContent+' 방문 선택　·　다음 단계는 집주인과 채팅'}))
 }else if(id===2){
  const example=q('#dew-example'),photo=photoArt(example)
  let enlarged=false
  on(example,'click',()=>{photo.play();enlarged=!enlarged;example.setAttribute('aria-pressed',String(enlarged))})
  signal.addEventListener('abort',()=>photo.destroy(),{once:true})
  lab.innerHTML='<div class="film"></div>'+range(10,'스토리보드 컷 선택')
  function scrub(){const i=+q('input').value
   q('.film').innerHTML=boards[i]
   q('.cut-note').textContent=data.steps[i<3?0:i<9?1:2][2]
   q('output').textContent=number(i+1)+' / 11　'+['한강 위의 불빛','UFO 등장','바나나 투하','강변에 착륙','앰플 등장','한 방울 떨어뜨리기','반점이 옅어지기 시작','퍼프로 마무리','노란 껍질로 변신','바나나 회수','다음 구조 요청'][i]}
  const film=q('.film'),slider=q('input')
  film.tabIndex=0;film.setAttribute('role','button');film.setAttribute('aria-label','다음 콘티 보기')
  tilt(film)
  function advance(){slider.value=(Number(slider.value)+1)%11;scrub()}
  on(film,'click',advance)
  on(film,'keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();advance()}})
  on(slider,'input',scrub);scrub()
 }else{
  lab.innerHTML='<div class="breath"><i></i></div><button class="begin">시작하기 ↗</button><output>준비</output>'
  let timer
  const btn=q('.begin'),out=q('output')
  on(q('.breath'),'click',()=>btn.click())
  function finish(label){clearTimeout(timer);lab.classList.remove('inhale','exhale');out.textContent=label;btn.textContent='다시 시작 ↗'}
  on(btn,'click',()=>{
   if(lab.classList.contains('inhale')||lab.classList.contains('exhale'))return finish('준비')
   lab.classList.add('inhale');btn.textContent='멈추기';out.textContent='천천히 들이쉬기'
   timer=setTimeout(()=>{lab.classList.replace('inhale','exhale');out.textContent='길게 내쉬기';timer=setTimeout(()=>finish('한 번의 호흡 완료'),4200)},3200)
  })
  signal.addEventListener('abort',()=>clearTimeout(timer))
 }
}

const book=$('#casebook'),viewer=$('#viewer')
const number=n=>String(n).padStart(2,'0')
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let origin=null,returnFocus=null,stopGallery=()=>{}
function enterWork(){
 origin=poster.getBoundingClientRect()
 returnFocus=document.activeElement
 location.hash=slugs[active]
}
function paintCase(id){
 const p=projects[id],next=(id+1)%projects.length,art=$('#cb-art')
 $('#case-name').innerHTML='<span>'+works[id][0]+'</span><small>('+editorial[id].topic+')</small>'
 $('#cb-index').textContent=number(id+1)+' / '+number(projects.length)
 $('#cb-info').innerHTML=[['Year',works[id][4]],['Team',p.team],['Role',p.role],['AI use',p.ai]].map(([label,value])=>'<dt>('+label+')</dt><dd>'+value+'</dd>').join('')
 const leads=[
  '장소에 음악과 사연을 남기고, 같은 길을 걷는 누군가가 그 곡을 발견하는 iOS 앱입니다. 팀과 함께 기획한 발굴 경험을 전시장에서는 모래를 파는 행동으로 옮겼습니다.',
  '대학 근처에서 빈방을 찾는 학생과 방문 일정을 조율하는 집주인. 두 사람이 같은 정보를 보고 약속을 잡을 수 있는 주거 서비스를 기획했습니다.',
  '한강에 불시착한 거대한 바나나의 갈색 반점을 기미에 빗댔습니다. 앰플과 쿠션이 구조대가 되어 바나나를 되돌리는 광고 〈#개조〉를 기획했습니다.',
  '어린이 행동치료 워크북 REMIND ME의 사용 경험을 개선했습니다. 아이가 호흡을 연습하고 기분을 기록한 뒤, 자신이 만든 변화를 홈 화면에서 다시 볼 수 있게 했습니다.'
 ]
 $('#cb-story').innerHTML='<strong class="question">'+editorial[id].line+'</strong><p>'+leads[id]+'</p>'
 $('#cb-links').innerHTML=id===0?Object.entries(projectLinks).map(([k,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+(k==='Link'?'App Store':k)+' ↗</a>').join(''):''
 $('#cb-next').href=slugs[next]
 $('#cb-next').innerHTML='<span>Next project</span><strong>'+works[next][0]+' ↘</strong>'
 art.replaceChildren()
 detailArt=id===0?diggingArt(art):id===3?focusArt(art):illustration(art,id)
 book.focus({preventScroll:true})
 if(origin?.width&&!reduced()){
  const r=art.getBoundingClientRect()
  const t='translate('+(origin.left+origin.width/2-r.left-r.width/2)+'px,'+(origin.top-r.top)+'px) scale('+(origin.width/r.width)+')'
  art.animate([{transform:t},{transform:'none'}],{duration:540,easing:'cubic-bezier(.2,.76,.2,1)'})
 }
 origin=null
 art.setAttribute('aria-label',['LP 돌려 음표 띄우기','집 주변 시점 바꾸기','바나나 반점 변화 보기','FOCUS 글자 맞추기'][id])
 art.onclick=e=>{e.stopPropagation();detailArt?.play()}
 const ctrl=new AbortController()
 $('#materials').open=false
 const dispose=makeGallery(p.slides)
 stopGallery=()=>{ctrl.abort();dispose();art.onclick=null}
 if(id===3)mountPrototype(ctrl.signal)
 journey(id,ctrl.signal)
}
function makeGallery(slides){
 const gallery=$('#cb-gallery'),play=$('#cb-play'),ctrl=new AbortController()
 const on=(node,name,fn)=>node.addEventListener(name,fn,{signal:ctrl.signal})
 let index=0,auto=!reduced(),visible=false,timer
 function schedule(){
  clearTimeout(timer)
  play.textContent=auto?'Pause':'Play'
  play.setAttribute('aria-label',auto?'자동 재생 정지':'자동 재생 시작')
  if(auto&&visible&&$('#materials').open&&!viewer.open&&!document.hidden&&!askDialog.open)timer=setTimeout(()=>show(1),6000)
 }
 function show(delta=0){
  index=(index+delta+slides.length)%slides.length
  const [alt,...urls]=slides[index]
  for(const area of [gallery,viewer]){
   area.querySelector('.cb-count').textContent=number(index+1)+' / '+number(slides.length)
   const frame=area.querySelector('.cb-frame')
   frame.classList.toggle('multi',urls.length>1)
   frame.replaceChildren(...urls.map((url,i)=>{const img=new Image();img.alt=i?'':alt;img.src=url;img.draggable=false;return img}))
  }
  schedule()
 }
 function step(d){auto=false;show(d)}
 function enlarge(){viewer.showModal();schedule()}
 for(const area of [gallery,viewer]){
  on(area.querySelector('.prev'),'click',()=>step(-1))
  on(area.querySelector('.next'),'click',()=>step(1))
  const frame=area.querySelector('.cb-frame')
  let start,swiped=false
  on(frame,'touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;swiped=false})
  on(frame,'touchend',e=>{
   if(!start)return
   const end=e.changedTouches[0],dx=end.clientX-start.clientX
   if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)){swiped=true;step(dx<0?1:-1)}
   start=null
  })

  on(frame,'mousedown',()=>swiped=false)
  on(frame,'click',e=>{if(!swiped)step(e.clientX<frame.getBoundingClientRect().left+frame.getBoundingClientRect().width/2?-1:1);swiped=false})
 }
 on($('#cb-expand'),'click',enlarge)
 on($('#cb-close'),'click',()=>viewer.close())
 on(viewer,'close',schedule)
 on(play,'click',()=>{auto=!auto;schedule()})
 on(document,'visibilitychange',schedule)
 on(askDialog,'close',schedule)
 on(document,'keydown',e=>{
  if(e.defaultPrevented||e.target?.matches?.('input,textarea')||(!viewer.open&&!visible)||askDialog.open||modal.open||!menu.hidden||e.altKey||e.metaKey||e.ctrlKey)return
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 })
 const observer=new IntersectionObserver(entries=>{visible=entries[0].intersectionRatio>=.25;schedule()},{threshold:.25})
 observer.observe(gallery)
 show()
 return ()=>{ctrl.abort();observer.disconnect();clearTimeout(timer);visible=false}
}
// 브라우저 안에서 프로젝트와 질문 주제를 찾고, 확인된 내용으로 답한다.
const projectQA=(()=>{
 const all=[0,1,2,3]
 const starters=[
 '디깅 앱 다운로드 링크가 궁금해요.',
 '지방자취국은 어떤 사용자 조사를 했나요?',
 '공모전 대상을 받은 광고가 궁금해요.',
 'FOCUS에서 직접 맡은 일은 무엇인가요?']
 const follow=[
 ['디깅 앱 다운로드 링크가 궁금해요.','디깅 공식 인스타그램을 보고 싶어요.','DIGGING에서 음악을 어떻게 발견하나요?','디깅에서 채지혜가 맡은 역할은 무엇인가요?'],
 ['지방자취국 설문에서 무엇을 조사했나요?','지방자취국은 어떻게 방을 찾나요?'],
 ['이지듀에 바나나가 등장하는 이유는?','이지듀 테스트 결과는 어땠나요?'],
 ['FOCUS 프로토타입 링크가 궁금해요.','FOCUS의 호흡 활동은 어떻게 진행되나요?','FOCUS의 어린이 인터뷰에서 무엇을 알게 됐나요?','FOCUS에서 맡은 역할은 무엇인가요?']]
 const names=[/digging|디깅|다카포|dacapo/,/지방자취국|자취국|네오브릭|neobrick|localliving/,/easydew|이지듀|이지 dew|지듀잇|fooh/,/focus|포커스|remindme|리마인드미/]
 const subjects=[/아우터|이너|outer|inner|음악|노래|음원|플레이리스트|발굴|위치기반|출시|전시|졸업|졸작|앱스토어|appstore|ios|디깅|지도|모래|music/,/자취|주거|후기|집구|방구|방찾|공실|실거주|매물|대학생|주택|부동산|방문예약|housing/,/공모전|바나나|한강|갈변|캠페인|가상옥외|기미|화장품|앰플|쿠션|스토리보드|광고|개조|수상|대상받|대상을받|상받|상탄|사용성테스트|award/,/아동|어린이|아이들|아이의|아이를|소아|워크북|자기조절|감정나무|마음숨결|신호등|아바타|집중력|호흡|민들레|카드게임|프로토타입|피그마|figma|행동치료|workbook/]
 const facts={
 intro:['DIGGING은 특정 장소에 음악과 한 줄 이야기를 남기는 iOS 앱이에요. 다른 사람이 그 장소 근처까지 걸어가면 숨겨진 곡을 발견할 수 있어요. App Store에 출시됐어요.',
 '지방자취국은 처음 자취하는 대학생이 방 사진만으로 알기 어려운 생활 환경을 확인하도록 기획한 서비스예요. 조건에 맞는 방을 찾고 실거주 후기를 읽은 뒤 방문을 예약할 수 있어요.',
 'Easydew는 한강에 떨어진 거대한 갈변 바나나를 앰플과 쿠션이 구하는 가상옥외광고 기획이에요. 지듀-잇 팀이 2025년 이지듀 공모전 광고 기획 부문에서 대상을 받았어요.',
 'FOCUS는 5인 팀이 소아 행동치료 워크북 REMIND ME의 사용 경험을 개선한 프로젝트예요. 주간 미션부터 감정 기록, 코인을 쓰는 상점까지 연결했어요.'],
 role:['Da Capo 세 명이 서비스를 공동 기획했어요. 채지혜는 팀 노션 전체를 관리하고 발표자료 4회와 앱 와이어프레임을 제작했어요. 전시 공간 구성, 폼보드 제작, 마케팅 콘텐츠 발행, 기자재 조사와 지출 내역 정리도 담당했어요. iOS 앱 개발은 팀장이 맡았어요.','NeoBrick에서 마케팅 전략과 서비스 기획을 맡았어요. 대학생 서포터즈와 초기 가입 프로모션을 제안했고, 방 탐색부터 실거주 후기 확인, 방문 예약까지 이어지는 흐름을 설계했어요.','지듀-잇 팀에서 캠페인 기획을 맡았어요. 팀은 소비자 조사와 종이 시안 테스트를 거쳐 11컷의 스토리보드를 완성했어요.','채지혜는 팀원과 Figma 프로토타입을 공동 제작하고 발표자료를 만들었어요. 난이도를 조절해 같은 모양을 짝짓는 카드 스왑도 제안했어요.'],
 feature:['지도에서 주변 핀을 찾고, 그 위치에 가까이 가면 곡과 코멘트가 열려요. 다섯 곡 이상 발굴하면 Inner에서 취향과 칭호를 확인할 수 있어요.','원하는 조건으로 매물을 좁히고, 실거주자의 후기를 읽은 뒤 방문 시간을 정해요. 입주 후에는 지역 생활 정보도 나눌 수 있도록 기획했어요.','갈색 반점이 있는 바나나를 고른 이유는 변화가 한눈에 보이기 때문이에요. 앰플 한 방울로 반점이 옅어지고 쿠션 퍼프가 남은 자국을 두드리면서 바나나가 다시 노랗게 변해요.','화면 속 민들레의 변화를 따라 호흡을 연습해요. 신호에 반응하는 활동과 카드 게임을 감정 기록과 보상 화면으로 연결해 아이가 다음 활동을 이어가도록 했어요.'],
 research:[null,'대학생 48명 설문과 집주인 6명 인터뷰를 진행했어요. 공실 여부, 실제 거주 후기, 방문 가능 시간을 중심으로 탐색 과정을 정리했어요.','설문은 총 64건이었어요. 여성 응답자 53명 중 84.91%가 ‘개조’라는 표현에 흥미와 독창성을 느꼈고, 77.36%가 제품 검색 또는 구매 의향을 밝혔어요. 별도 시안 테스트에 참여한 15명 모두 제품 기능과 광고 메시지를 이해했다고 답했어요.',null],
 outcome:['9월 25일 App Store에 출시했어요. 11월 26~29일 전시 기간 중 앱 전체에서 음악 묻기 156건과 발굴 114건을 기록했어요.','대학생 48명의 설문을 바탕으로 후기 확인과 방문 예약을 연결한 주거 서비스 흐름을 기획했어요.','2025년 5월 9일 이지듀 가상옥외광고 공모전 광고 기획 부문 대상을 받았어요. 하단 작업 자료의 마지막 장에서 상장을 확인할 수 있어요.','Figma 프로토타입과 UX 개선 발표자료를 완성했어요. 앱 출시나 치료 효과를 검증한 프로젝트는 아니에요.'],
 team:projects.map(p=>'팀 구성은 '+p.team+'입니다.'),
 date:works.map(w=>'프로젝트 연도는 '+w[4]+'년입니다.'),
 exhibit:['경기아트센터 《.ZIP》에서 모종삽으로 모래 속 음악 캡슐을 찾는 체험을 운영했어요. 채지혜가 중앙 발굴대와 앱·웹 체험대, 소개 패널이 있는 공간을 설계했어요.'],
 why:['추천을 받아도 비슷한 음악만 듣게 되는 경험에서 출발했어요. 오늘 걷는 길과 그곳을 먼저 지나간 사람의 취향을 새로운 선곡 기준으로 삼았어요.',null,null,null]
 }
 facts.research[3]='어린이의 워크북 체험 후 미션의 재미와 보상에 관해 인터뷰했어요.';facts.why[1]=facts.intro[1];facts.why[2]=facts.feature[2];facts.why[3]='코인을 모아도 사용할 곳이 불분명하고, 미션을 계속할 동기가 부족한 점에서 출발했어요.'
 // 짧은 한국어 질문의 띄어쓰기와 표현 차이를 보완하는 문자 단위 최근접 예문 검색
 const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'')
 const examples=[
 ['role','담당한 업무|본인이 한 일|어떤 역할을 했나요|기여도가 궁금해요'],
 ['team','팀 구성|함께한 사람|팀원 수|몇 명이 만들었나요'],
 ['research','설문 결과|사용자 조사는|리서치 과정|테스트 참가자는 몇 명인가요'],
 ['outcome','주요 성과|어떤 상을 받았나요|출시된 서비스|결과물'],
 ['why','왜 만들었나요|어떤 문제를 해결했나요|기획 의도와 배경'],
 ['feature','어떻게 사용하나요|주요 기능|구체적인 진행 방식|동작 원리|어떤 활동을 하나요'],
 ['date','언제 만들었나요|진행 기간|몇 년도 프로젝트']]
 const grams=s=>{const v=clean(s);return new Set(Array.from(v).slice(1).map((_,i)=>v.slice(i,i+2)))}
 const samples=examples.flatMap(([tag,list])=>list.split('|').map(x=>[tag,grams(x)]))
 function topic(q){
  if(/팀이름|팀은|팀명|팀원|팀구성|팀규모|몇명|팀규모|누구와|몇인|인원|협업/.test(q)&&!/설문|테스트|조사/.test(q))return 'team'
  if(/역할|맡|담당|기여|본인|직접한|한일|role/.test(q))return 'role'
  if(/설문|검증|테스트|리서치|조사|응답|구매의향/.test(q))return 'research'
  if(/전시|모래/.test(q))return 'exhibit'
  if(/수상|성과|출시|공모전|대상받|대상을받|상받|상탄|결과|award/.test(q))return 'outcome'
  if(/언제|기간|연도|년도/.test(q))return 'date'
  if(/이유|왜|배경|문제|계기|의도/.test(q))return 'why'
  if(/기능|방법|과정|어떻게|활동|발견|바나나|호흡|진행|카드게임|구체|자세/.test(q))return 'feature'
  const g=grams(q);let best=.43,label='intro'
  for(const [tag,set] of samples){
   const score=2*[...set].filter(x=>g.has(x)).length/(set.size+g.size)
   if(score>best){best=score;label=tag}
  }
  return label
 }
 // 구체적인 요청을 일반 프로젝트 소개보다 먼저 처리한다.
 const getUrl=key=>projectLinks[key]
 function specific(q,named,previous){
  const hinted=named.length?named:all.filter(i=>subjects[i].test(q))
  const which=hinted.length?hinted:previous.length===1?previous:[]
  const one=which.length===1?which[0]:-1
  const result=(ids,text,points=[],links=[])=>({ids,text,points,links})
  if(/ai활용|ai사용|생성형ai|인공지능활용|ai를|ai도구/.test(q))return one===0?result([0],'DIGGING 홍보 문구의 초안을 쓰고 다듬는 데 AI를 활용했어요.'):result(one>=0?[one]:all,one>=0?works[one][0]+'에서도 생성형 AI를 활용했어요. 구체적인 도구와 작업 범위는 기록에 남아 있지 않아요.':'네 프로젝트 모두 AI를 활용했어요. DIGGING에서는 홍보 문구 초안을 작성하고 다듬었어요.')
  if(one===1&&/역할|맡|담당|마케팅|서포터즈/.test(q))return result([1],facts.role[1])
  if(one===3){
   if(/링크|url|바로가기|접속|체험해|프로토타입.{0,5}(보기|보고|어디|체험|실행|열어)|주소/.test(q)&&!/인터뷰|기여도|역할/.test(q))return result([3],'FOCUS 상세페이지에서 ‘프로토타입 체험’을 누르면 REMIND ME를 직접 조작할 수 있어요. Figma 로그인이 필요할 수 있어요.',[],[['Figma에서 열기',focusOriginal]])
   if(/기여도|기여율|퍼센트|몇프로|작업비중/.test(q))return result([3],'기록에서 개인 기여율은 확인되지 않아요.',[facts.role[3]])
   if(/역할|맡|담당|직접한|본인|기여|제안/.test(q))return result([3],facts.role[3])
   if(/인터뷰|조사|리서치|테스트|검증|설문/.test(q))return result([3],'팀은 어린이에게 워크북을 체험하게 하고 상점이 없어도 미션을 할지 물었어요.',['한 참여자는 미션 자체가 도움이 돼 계속할 것 같다고 답했고, 다양한 미션과 아이템을 얻는 재미도 언급했어요.','참여 경험에 관한 의견으로, 임상 효과를 측정한 결과는 아니에요.'])
   if(/호흡|마음숨결|민들레/.test(q))return result([3],'화면 아래 막대를 따라 호흡하고, 숨을 내쉬는 단계에서 민들레 씨앗이 흩어지는 모습을 볼 수 있어요.')
   if(/감정나무|감정기록/.test(q))return result([3],'기분에 맞는 잎과 이야기를 남기면 홈의 나무에 반영돼요. 지난 기록도 다시 볼 수 있어요.')
   if(/상점|코인|보상/.test(q))return result([3],'미션에서 얻은 코인으로 직업별 아바타 의상을 사고 마이페이지에서 확인할 수 있게 했어요.')
   if(/카드게임|카드스왑/.test(q))return result([3],'개인 제안은 같은 모양을 짝짓는 카드 스왑이었어요. 팀 최종안은 튜토리얼과 단계별 타이머를 둔 언어 바꾸기 카드 게임이에요.')
   if(/치료효과|효과검증|출시|성과|결과물/.test(q))return result([3],facts.outcome[3])
  }
  const store=['App Store에서 DIGGING 다운로드',getUrl('Link')]
  const web=['DIGGING 웹사이트 열기',getUrl('Website')]
  const count=/다운로드(건수|수|횟수|몇|실적)|몇(명|번|건).*다운|설치(수|건수)|누적다운|이용자수|조회수|매출|활성사용자/.test(q)
  if((one===0||(!which.length&&/공식인스타|마케팅콘텐츠|디깅공식/.test(q)))&&/마케팅|홍보|인스타|instagram|공식계정|sns|피드/.test(q)){
   const social=['@digging_official__ 공식 인스타그램',getUrl('Instagram')]
   if(/팔로워|조회수|도달수|노출수|전환율/.test(q))return result([0],'인스타그램 성과 수치는 포트폴리오에 공개되어 있지 않아요.',[],[social])
   return result([0],'채지혜가 DIGGING 공식 인스타그램 콘텐츠를 기획하고 발행했어요.',['브랜드 티저와 앱 사용법은 3분할 시리즈로, 전시 포스터는 9분할로 기획했어요.','현장 체험 안내에서는 모래 속 음악 캡슐을 찾는 방법을 소개했어요.'],[social])
  }
  if(one===0){
   if(/방문객수|관람객수|전시방문자|관람인원/.test(q))return result([0],'전시장 방문 인원은 공개된 기록에서 확인할 수 없어요.')
   if(/이용자수|활동계정|활성사용자|사용자수/.test(q))return result([0],'출시 전 기록을 포함해 2026년 8월 3일부터 12월 12일까지 이용 계정은 111개, 활동 계정은 52개였어요. 활동 계정 28개(53.8%)가 이틀 이상 음악을 묻거나 발굴했어요.')
   if(/성과|실적|몇건|수치/.test(q)&&!count)return result([0],facts.outcome[0],['전시장 방문 인원과는 다른 수치예요.'])

   if(/노션|와이어프레임|기자재|폼보드|발표자료|개발자|누가개발|개발했|개발도|개발담당|사무|역할|담당|기여한/.test(q))return result([0],facts.role[0])
  }
  if(count)return result(which,'해당 수치는 포트폴리오에 공개되어 있지 않아요.')
  const download=/다운로드|다운받|다운링크|설치|앱스토어|appstore|아이폰|안드로이드|플레이스토어|android|구글플레이|어디서받|어디서깔|download/.test(q)
  const website=/웹사이트|홈페이지|웹주소|사이트링크|웹페이지/.test(q)
  const link=/링크|바로가기|접속|주소|url/.test(q)
  if(download||website||link||/실제로출시한앱/.test(q)){
   if(one>0)return result([one],works[one][0]+'의 외부 링크는 등록되어 있지 않아요. 아래 상세 페이지에서 기획 과정과 결과물을 볼 수 있어요.')
   if(one===0||download||/출시한앱|앱링크/.test(q)){
    if(/안드로이드|플레이스토어|android|구글플레이/.test(q))return result([0],'현재 포트폴리오에서 확인되는 DIGGING 배포처는 iOS App Store예요. 안드로이드 다운로드 링크는 등록되어 있지 않아요.',[],[store])
    if(website&&!download)return result([0],'DIGGING 웹사이트에서 위치 기반 음악 발굴 서비스를 살펴볼 수 있어요.',[],[web])
    if(download)return result([0],'DIGGING은 iPhone에서 아래 App Store 링크로 설치할 수 있어요.',[],website?[store,web]:[store])
    return result([0],'DIGGING은 장소에 음악을 남기고 직접 찾아가는 iOS 앱이에요. App Store에 출시했고, 웹사이트에서도 프로젝트를 소개하고 있어요.',[],[store,web])
   }
   return result(which.length?which:all,'확인하고 싶은 프로젝트를 선택해 주세요. DIGGING은 앱 다운로드와 웹사이트 링크도 제공해요.',[],[store,web])
  }
  if(/수상|공모전|무슨상|어떤상|상받|상탄|대상받|대상을받|상장|award/.test(q)&&!/조사|테스트|설문|기여|역할/.test(q)){
   if(named.length===1&&one!==2)return result(named,'이 프로젝트의 상세 페이지에는 수상 내역이 기재되어 있지 않아요.')
   return result([2],'지듀-잇 팀이 이지듀 가상옥외광고 공모전에서 광고 기획 부문 대상을 받았어요.',['수상일은 2025년 5월 9일이에요.','한강에 떨어진 갈변 바나나를 앰플과 쿠션이 구하는 이야기를 11컷 스토리보드로 기획했어요.'])
  }
  if(/데이터분석|설문|조사|사용자연구|인터뷰|리서치|테스트|검증|응답|구매의향|구매전환|전환율/.test(q)){
   const housing='지방자취국은 대학생 48명 설문과 안성 지역 집주인 6명 인터뷰를 진행했어요. 학생은 실시간 공실 확인이 어렵고 집주인은 반복 문의와 방문 일정 조율이 부담스러웠어요.'
   const survey='이지듀는 설문 64건을 모았어요. 여성 응답자 53명 중 84.91%가 ‘개조’ 콘셉트에 흥미와 독창성을 느꼈어요.'
   const trial='별도 시안 테스트에 참여한 20대 여성 15명 전원이 제품 기능과 광고 메시지를 이해했다고 답했어요.'
   if(one===1)return result([1],housing,['조사 내용을 바탕으로 조건 검색부터 후기 확인, 방문 예약까지 한 흐름으로 연결했어요.'])
   if(one===2||/구매의향|구매전환|전환율/.test(q)){
    if(/구매|전환율/.test(q))return result([2],'이지듀 설문에서 여성 응답자 53명 중 77.36%가 제품을 검색하거나 구매할 의향이 있다고 답했어요. 실제 구매 전환율은 공개되지 않았어요.')
    if(/테스트/.test(q)&&!/설문/.test(q))return result([2],'시안 테스트 참여자 15명 전원이 광고 메시지를 이해했다고 답했어요.',['기미 케어에 관심 있는 20대 여성에게 종이 시안을 보여주고, 제품 기능과 광고 내용을 어떻게 이해했는지 확인했어요.','테스트 후 11컷 스토리보드를 수정했어요.'])
    return result([2],survey,['같은 응답자 중 77.36%가 제품을 검색하거나 구매할 의향을 보였어요.',trial])
   }
   if(one===0||one===3)return result([one],works[one][0]+'의 조사 인원과 검증 결과는 상세 페이지에 기재되어 있지 않아요.')
   return result([1,2,3],'세 프로젝트에서 사용자 조사를 진행했어요.',[housing,survey,trial,'FOCUS는 어린이가 워크북을 체험한 뒤 미션과 보상에 대한 의견을 들었어요.'])
  }
  if(/기여도|기여율|퍼센트|몇프로|작업비중/.test(q)){
   if(one>=0&&one!==3)return result([one],'이 프로젝트의 기여 비율은 공개되어 있지 않아요.',[facts.role[one]])
   return result([3],facts.role[3])
  }
  if(/성과|주요결과|수치|실적|숫자/.test(q)&&!named.length&&!hinted.length&&(!previous.length||/전체|대표|프로젝트별/.test(q)))
   return result(all,'네 프로젝트에서 확인할 수 있는 주요 결과예요.',['DIGGING은 iOS 앱을 출시하고 졸업 전시에서 음악 발굴 체험을 선보였어요.','지방자취국은 대학생 48명에게 방을 구한 경험을 조사했어요.','이지듀는 가상옥외광고 공모전 광고 기획 부문 대상을 받았어요.','FOCUS는 REMIND ME의 Figma 프로토타입과 UX 개선 발표자료를 완성했어요.'])
 }
 function reply(raw,previous=[]){
  const q=clean(raw),tag=topic(q)
  const match=rs=>all.filter(i=>rs[i].test(q))
  let ids=match(names)
  const exact=specific(q,ids,previous)
  if(exact)return exact
  const direct=ids.length
  if(!direct)ids=match(subjects)
  if(!direct&&/추천|대표작|대표프로젝트|처음보/.test(q)&&!ids.length)return {ids:[0],text:'DIGGING부터 살펴보세요. 음악을 발견하는 방식을 기획하고 iOS 앱으로 출시한 뒤, 졸업 전시에서는 모래를 직접 파는 체험으로 확장한 프로젝트예요.'}
  if(!direct&&/전체|모두|네가지|4개|한눈|모든프로젝트/.test(q))ids=all
  if(!ids.length&&/2025|2026/.test(q))ids=all.filter(i=>q.includes(String(works[i][4])))
  if(!ids.length&&/서비스기획|서비스디자인/.test(q))ids=[0,1]
  if(!ids.length&&/ux|ui|인터랙|인터렉/.test(q))ids=[3,0]
  if(!ids.length&&/앱|모바일/.test(q))ids=[0,3]
  if(!ids.length&&previous.length&&(tag!=='intro'||/그거|이건|더알려|팀은|다시/.test(q)))ids=previous
  if(!ids.length&&tag==='research')ids=[1,2,3]
  if(!ids.length&&/안녕|반가워|하이/.test(q))return {ids:all,text:'안녕하세요! 채지혜의 포트폴리오에서 궁금한 프로젝트를 골라 보세요. 역할과 기획 과정도 물어볼 수 있어요.'}
  if(!ids.length&&(/프로젝트|포트폴리오|추천|작업|소개|비교|works|경험|강점|기획/.test(q)||tag!=='intro'))ids=all
  if(!ids.length)return {ids:[],text:'이 질문과 맞는 내용을 찾지 못했어요. 네 프로젝트의 기획 과정, 역할, 사용자 조사나 성과에 대해 물어보세요.'}
  const text=ids.map(i=>{
   let ans=facts[tag][i]
   if(i===2&&tag==='outcome'&&/광고|궁금|아이디어/.test(q))ans=facts.intro[2]

   if(i===2&&tag==='team')ans='지듀-잇 팀은 송지선, 박민지, 채지혜 세 명으로 구성됐어요.'
   if(/매출|다운로드수|이용자수|조회수|예산|연봉|개발언어|기술스택|개인정보|전화번호|비용|몇살/.test(q))ans=null
   else if(i===0&&/아우터|outer|이너|inner|핀을|지도에서|코멘트/.test(q))ans=facts.feature[0]
   else if(i===2&&/설문|조사|구매의향/.test(q))ans=facts.research[2]
   else if(i===2&&/스토리보드|결말|마지막장면/.test(q))ans='한강에 UFO가 떨어뜨린 갈변 바나나를 앰플과 쿠션이 구해요. 바나나가 회수된 뒤 더 많은 갈변 바나나가 몰려오는 반전까지 11컷으로 구성했어요.'
   else if(i===0&&/플레이리스트|취향|칭호/.test(q))ans='다섯 곡 이상 발굴하면 장르와 취향 칭호를 볼 수 있어요. 발굴하거나 좋아요를 누른 곡으로 플레이리스트를 만들 수도 있어요.'
   else if(i===2&&/테스트/.test(q)&&tag==='research')ans='기미 케어에 관심 있는 20대 여성 15명에게 종이 시안을 보여줬어요. 모두 제품 기능과 광고 메시지를 이해했다고 답했고, 테스트를 거쳐 11컷 스토리보드를 수정했어요.'
   if(!ans)ans='이 항목에 대한 구체적인 기록은 아직 없어요. 상세 페이지에서 공개된 내용을 확인할 수 있어요.'
   return ((ids.length>1||!direct)&&!ans.startsWith(works[i][0])?works[i][0]+'\n':'')+ans
  }).join('\n\n')
  return {text,ids}
 }
 return {reply,starters,follow}
})()
const askDialog=$('#ask')
function searchWorks(){
 menu.hidden=true
 if(!askDialog.open)askDialog.showModal()
 if(matchMedia('(hover:hover)').matches)$('#aq-input').focus()
}
function setupQuestions(){
 const input=$('#aq-input'),form=$('#aq-form'),send=form.querySelector('button'),body=$('#aq-body'),log=$('#aq-log'),start=$('#aq-start'),choices=$('#aq-prompts')
 let context=[],timer=0
 function el(tag,cls,text){
  const node=document.createElement(tag);node.className=cls
  if(text)node.textContent=text
  return node
 }
 function dot(i){
  const d=el('i','aq-dot');d.style.setProperty('--accent',accents[works[i][0]]||'#181818');return d
 }
 function prompts(items){
  choices.replaceChildren()
  items.forEach(([label,i])=>{
   const b=el('button','aq-choice',label)
   if(i!==undefined)b.prepend(dot(i))
   b.onclick=()=>ask(label);choices.append(b)
  })
 }
 function update(){
  input.style.height='auto';input.style.height=Math.min(108,input.scrollHeight)+'px'
  send.disabled=!!timer||!input.value.trim()
 }
 function reset(){
  clearTimeout(timer);timer=0;context=[];input.value='';log.replaceChildren();start.hidden=false
  prompts(projectQA.starters.map((q,i)=>[q,i]));update();body.scrollTop=0
 }
 function ask(value){
  const q=value.trim()
  if(!q||timer)return
  start.hidden=true;choices.replaceChildren()
  const user=el('div','aq-user',q),answer=el('div','aq-answer'),dots=el('div','aq-wait')
  dots.setAttribute('role','status');dots.setAttribute('aria-label','답변을 찾고 있어요')
  dots.innerHTML='<i></i><i></i><i></i>'
  answer.append(el('span','aq-label','A.'),dots)
  log.append(user,answer);body.scrollTop=body.scrollHeight
  if(input.value.trim()===q)input.value=''
  timer=setTimeout(()=>{
   timer=0
   const {text,ids,points=[],links=[]}=projectQA.reply(q,context)
   if(ids.length)context=ids
   function rich(tag,value){
    const part=el(tag,'')
    const pattern=/(광고 기획 부문 대상|App Store|iOS 앱을 출시|Figma 프로토타입|\d{4}년 \d+월 \d+일|\d+(?:\.\d+)?(?:%|명 전원|명|건|컷|인))/g
    value.split(pattern).forEach((v,i)=>part.append(i%2?el('strong','',v):document.createTextNode(v)))
    return part
   }
   dots.replaceWith(rich('p',text))
   if(points.length){
    const ul=el('ul','')
    points.forEach(v=>ul.append(rich('li',v)));answer.append(ul)
   }
   for(const [label,url] of links){
    if(!url)continue
    const a=el('a','aq-direct',label)
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.append(el('span','','↗'));answer.append(a)
   }

   for(const i of ids){
    const a=el('a','aq-link',works[i][0]);a.href=slugs[i];a.prepend(dot(i));a.append(el('span','','프로젝트 보기 ↗'))
    a.onclick=()=>{askDialog.close();origin=null;returnFocus=null}
    answer.append(a)
   }
   let next=ids.length===1?projectQA.follow[ids[0]].filter(x=>x!==q).map(x=>[x,ids[0]]):projectQA.starters.map((x,i)=>[x,i])
   if(ids.length===1)next.push(['전체 프로젝트 보기'])
   prompts(next);update()
   body.scrollTop+=Math.min(user.getBoundingClientRect().top-body.getBoundingClientRect().top-18,body.scrollHeight-body.clientHeight-body.scrollTop)
  },reduced()?300:1050)
  update()
  if(matchMedia('(hover:hover)').matches)input.focus({preventScroll:true})
 }
 input.oninput=update
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();ask(input.value)}}
 form.onsubmit=e=>{e.preventDefault();ask(input.value)}
 $('#aq-close').onclick=()=>askDialog.close()
 $('#aq-new').onclick=()=>{reset();input.focus()}
 askDialog.onclick=e=>{if(e.target===askDialog)askDialog.close()}
 askDialog.addEventListener('close',()=>{if(timer){clearTimeout(timer);timer=0;const last=log.lastElementChild;last?.previousElementSibling?.remove();last?.remove();if(!log.children.length)reset();else prompts(projectQA.starters.map((q,i)=>[q,i]));update()}})
 reset()
}
setupQuestions()

function route(){
 if(askDialog.open)askDialog.close()
 cancelRow();previousPoint=null
 stopGallery();workArt?.destroy();detailArt?.destroy();workArt=detailArt=null
 menu.hidden=true;modal.close()
 if(viewer.open)viewer.close()
 const hash=location.hash||'#home'
 const id=slugs.indexOf(hash),wasReading=!book.hidden
 for(const page of ['#home','#about','#contact'])$(page).hidden=hash!==page
 $('main').hidden=hash!=='#works'
 book.hidden=id<0

 if(hash==='#home')requestAnimationFrame(centerLens)
 document.body.classList.toggle('reading',id>=0)
 scrollTo(0,0)
 if(id>=0){
  if(id!==diggingId)resetDig()
  if(id!==3)resetFocus()
  resetIllustrations(id)
  active=id
  paintCase(id)
 }else if(hash==='#works'){
  const selected=wasReading?active:0
  render("",selected)
  if(wasReading){
   const row=names.querySelector('[aria-pressed=true]')
   const target=returnFocus===visit||returnFocus===poster?returnFocus:row
   target?.focus({preventScroll:true})
   returnFocus=null
  }
 }
}
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash&&a.hash===location.hash&&!e.defaultPrevented){e.preventDefault();route()}})
addEventListener('keydown',e=>{
 if(e.key!=='Escape'||viewer.open||modal.open||askDialog.open)return
 if(!menu.hidden)menu.hidden=true
 else if(!book.hidden)location.hash='#works'
})
setupProfile();addEventListener('hashchange',route);addEventListener('resize',layout);document.fonts.ready.then(layout);route()
// 흰 구슬은 마우스 위치에 바로 놓고, 잔상만 최근 이동 경로를 따라갑니다.
function setupGlassPointer(){
 const fine=matchMedia('(any-pointer:fine) and (forced-colors:none)')
 const root=document.documentElement,layer=document.createElement('div')
 layer.className='jh-pointer'
 layer.setAttribute('aria-hidden','true')
 const topLayer=typeof layer.showPopover==='function'
 if(topLayer)layer.setAttribute('popover','manual')
 const count=44,span=560
 const dots=Array.from({length:count+1},()=>{
  const dot=document.createElement('i')
  layer.append(dot)
  return dot
 }).reverse()
 let path=[],raf=0,host=null
 function hide(){
  root.classList.remove('jh-mouse')
  cancelAnimationFrame(raf)
  raf=0;path=[];host=null
  layer.remove()
 }
 // 열린 대화상자 위에서도 같은 커서를 사용합니다.
 function mount(){
  const parent=askDialog.open?askDialog:viewer.open?viewer:modal.open?modal:document.body
  if(host===parent)return
  layer.remove()
  parent.append(layer)
  if(topLayer)layer.showPopover()
  host=parent
  root.classList.add('jh-mouse')
 }
 function place(dot,x,y,size){
  dot.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+size+')'
 }
 function draw(){
  raf=0
  const now=performance.now(),tip=path[path.length-1]
  while(path.length>2&&path[1].time<now-span)path.shift()
  let j=path.length-1
  for(let i=1;i<=count;i++){
   const age=i/(count+1),t=now-span*age
   const dot=dots[i]
   if(t<path[0].time||t>=tip.time){dot.style.opacity='0';continue}
   while(j>1&&path[j-1].time>t)j--
   const a=path[j-1],b=path[j],p=(t-a.time)/Math.max(.01,b.time-a.time)
   const x=a.x+(b.x-a.x)*p,y=a.y+(b.y-a.y)*p
   const distance=Math.hypot(tip.x-x,tip.y-y)
   dot.style.opacity=String(.91*(1-age)**.88*Math.min(1,distance/8))
   place(dot,x,y,.98-.72*age)
  }
  if(now-tip.time<span)raf=requestAnimationFrame(draw)
  else path=[tip]
 }
 function move(e){
  if(e.pointerType!=='mouse'||!fine.matches||e.target.closest?.('input,textarea,[contenteditable="true"]')){hide();return}
  const x=e.clientX,y=e.clientY,time=performance.now()
  mount()
  place(dots[0],x,y,1)
  const last=path[path.length-1]
  if(!last||reduced()){
   cancelAnimationFrame(raf);raf=0
   for(let i=1;i<=count;i++)dots[i].style.opacity='0'
   path=[{x,y,time}]
   return
  }
  if(last.x===x&&last.y===y)return
  if(time-last.time>span)path=[{...last,time:time-32}]
  else if(time-last.time>48)path.push({...last,time:time-16})
  path.push({x,y,time})
  if(!raf)raf=requestAnimationFrame(draw)
 }
 document.addEventListener('pointermove',move,{passive:true,capture:true})
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')hide()},true)
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()},true)
 document.addEventListener('visibilitychange',hide)
 addEventListener('blur',hide)
 fine.addEventListener('change',hide)
 const watch=new MutationObserver(()=>{if(host)mount()})
 for(const dialog of [viewer,modal,askDialog])watch.observe(dialog,{attributes:true,attributeFilter:['open']})
}
if(typeof PointerEvent!=='undefined')setupGlassPointer()
