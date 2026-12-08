// A small software-rendered 3D scene. No external runtime, textures, or tracking.
const canvas = document.querySelector('#architecture-scene');
const ctx = canvas.getContext('2d');
const button = document.querySelector('#scene-pause');
if (ctx) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = true;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;
  let pointer = {x: 0, y: 0};
  let current = {x: 0, y: 0};
  let width = 500, height = 540;
  const vertices = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  const faces = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]];
  const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  function transform([x,y,z], angle) {
    const ay = angle + current.x * .24;
    const ax = -.48 + current.y * .16;
    const xx = x*Math.cos(ay) + z*Math.sin(ay);
    const zz = -x*Math.sin(ay) + z*Math.cos(ay);
    return [xx,y*Math.cos(ax)-zz*Math.sin(ax),y*Math.sin(ax)+zz*Math.cos(ax)];
  }
  function project([x,y,z]) {
    const scale = Math.min(width,height) * .92 / (6.1 + z);
    return [width/2+x*scale,height/2+y*scale,z];
  }
  function line(a,b,color,lineWidth=1) {
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.stroke();
  }
  function draw(time) {
    ctx.clearRect(0,0,width,height);
    const angle = -.62 + Math.sin(time*.2)*.26;
    const pulse = Math.sin(time*.8)*.03;
    // Orbit paths sit behind the architecture layers in the same perspective space.
    for(let ring=0;ring<2;ring++) {
      ctx.beginPath();
      for(let i=0;i<=120;i++) {
        const a=i*Math.PI/60;
        const point=project(transform([Math.cos(a)*(2.45+ring*.2),.65+ring*.8,Math.sin(a)*(2.45+ring*.2)],angle));
        i===0?ctx.moveTo(point[0],point[1]):ctx.lineTo(point[0],point[1]);
      }
      ctx.strokeStyle=ring?'#8eb65a18':'#a2d57535';ctx.lineWidth=1;ctx.stroke();
    }
    const cubes = [
      {size:[1.55,.13,1.55],y:1.35+Math.sin(time*.7)*.04,tone:[99,144,71]},
      {size:[1.36,.23,1.36],y:.52+Math.sin(time*.7+.7)*.05,tone:[142,192,97]},
      {size:[1.12,.23,1.12],y:-.47+Math.sin(time*.7+1.4)*.06,tone:[176,224,121]},
      {size:[.76,.43,.76],y:-1.56+Math.sin(time*.7+2)*.07,tone:[197,244,124]}
    ];
    const polygons=[];
    for(const cube of cubes){
      cube.points=vertices.map(v=>transform([v[0]*cube.size[0],v[1]*cube.size[1]+cube.y,v[2]*cube.size[2]],angle));
      faces.forEach((face,i)=>polygons.push({points:face.map(j=>project(cube.points[j])),z:face.reduce((n,j)=>n+cube.points[j][2],0)/4,tone:cube.tone,face:i}));
    }
    polygons.sort((a,b)=>b.z-a.z).forEach(polygon=>{
      const [r,g,b]=polygon.tone;
      const light=[.16,.28,.13,.42,.19,.24][polygon.face];
      ctx.beginPath();polygon.points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
      ctx.fillStyle=`rgba(${r},${g},${b},${light+pulse})`;ctx.fill();
      ctx.strokeStyle=`rgba(${r},${g},${b},.65)`;ctx.lineWidth=.8;ctx.stroke();
    });
    cubes.forEach((cube,i)=>{
      const [r,g,b]=cube.tone;
      edges.forEach(([a,bIndex])=>line(project(cube.points[a]),project(cube.points[bIndex]),`rgba(${r},${g},${b},.45)`,.7));
      // Surface traces hint at circuit paths without using image assets.
      for(let trace=-1;trace<=1;trace++){
        const y=cube.y-cube.size[1]-.01;
        const a=project(transform([trace*cube.size[0]*.5,y,-cube.size[2]*.8],angle));
        const end=project(transform([trace*cube.size[0]*.5,y,cube.size[2]*.8],angle));
        line(a,end,`rgba(${r},${g},${b},.22)`);
      }
      const node=project(transform([cube.size[0],cube.y-cube.size[1],-cube.size[2]],angle));
      ctx.beginPath();ctx.arc(node[0],node[1],2.3,0,Math.PI*2);ctx.fillStyle='#d6ff9f';ctx.shadowBlur=12;ctx.shadowColor='#c5f47c';ctx.fill();ctx.shadowBlur=0;
    });
    // Central data bus, visible through the translucent floating layers.
    ctx.setLineDash([3,6]);
    line(project(transform([0,-2.1,0],angle)),project(transform([0,1.6,0],angle)),'#c5f47c6b');
    ctx.setLineDash([]);
    for(let i=0;i<22;i++) {
      const t=i*2.399963;
      const p=project(transform([Math.cos(t)*(2+i%3*.18),Math.sin(t*1.7)*2.2,Math.sin(t)*2],angle));
      ctx.beginPath();ctx.arc(p[0],p[1],i%4===0?1.5:.7,0,Math.PI*2);ctx.fillStyle=i%4===0?'#c9ec9b99':'#74975d66';ctx.fill();
    }
  }
  function tick(timestamp) {
    frame = 0;
    if(!visible || document.hidden) return;
    if(timestamp-lastTime>=32) {
      if(!paused) elapsed+=Math.min(timestamp-lastTime,64)/1000;
      current.x+=(pointer.x-current.x)*.09;current.y+=(pointer.y-current.y)*.09;
      draw(elapsed);lastTime=timestamp;
    }
    if(!paused) frame=requestAnimationFrame(tick);
  }
  function schedule(){if(!frame && !paused && visible && !document.hidden)frame=requestAnimationFrame(tick);}
  function resize(){
    const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;
    const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw(elapsed);
  }
  function updateButton(){button.textContent=paused?'Resume motion':'Pause motion';button.setAttribute('aria-pressed',String(paused));}
  button.addEventListener('click',()=>{paused=!paused;updateButton();schedule();});
  canvas.addEventListener('pointermove',event=>{
    if(reduced.matches || paused)return;
    const box=canvas.getBoundingClientRect();pointer={x:(event.clientX-box.left)/box.width*2-1,y:(event.clientY-box.top)/box.height*2-1};schedule();
  });
  canvas.addEventListener('pointerleave',()=>{pointer={x:0,y:0};});
  reduced.addEventListener('change',event=>{paused=event.matches;updateButton();schedule();});
  document.addEventListener('visibilitychange',()=>{lastTime=performance.now();schedule();});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();}).observe(canvas);
  new ResizeObserver(resize).observe(canvas);resize();updateButton();schedule();
}
