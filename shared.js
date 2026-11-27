document.querySelectorAll('[data-scene]').forEach((scene)=>{
  const object=scene.querySelector('.scene-object');
  if(!object) return;
  let down=false, startX=0, startY=0, rotY=0, rotX=0;
  scene.addEventListener('pointerdown',(e)=>{ if(e.target.closest('button')) return; down=true;startX=e.clientX;startY=e.clientY;scene.setPointerCapture(e.pointerId); });
  scene.addEventListener('pointermove',(e)=>{
    if(!down) return;
    const dx=e.clientX-startX,dy=e.clientY-startY; startX=e.clientX;startY=e.clientY;
    rotY=Math.max(-36,Math.min(36,rotY+dx*.35)); rotX=Math.max(-18,Math.min(18,rotX-dy*.2));
    object.style.transform=`rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });
  const release=()=>{down=false}; scene.addEventListener('pointerup',release);scene.addEventListener('pointercancel',release);
});
const finishes={stone:{name:'WARM STONE',colors:['#33281f','#b4a084','#e6d4b7','#75614b']},amber:{name:'SMOKED AMBER',colors:['#24170d','#81501e','#d49a52','#603817']},moss:{name:'PALE MOSS',colors:['#20251b','#748064','#c5c8a3','#3e4936']}};
document.querySelectorAll('[data-finish]').forEach((button)=>button.addEventListener('click',()=>{
  const finish=finishes[button.dataset.finish], bottle=document.querySelector('.serein-object');
  if(!finish||!bottle) return;
  bottle.style.background=`linear-gradient(90deg,${finish.colors[0]},${finish.colors[1]} 20%,${finish.colors[2]} 43%,${finish.colors[1]} 66%,${finish.colors[0]})`;
  document.getElementById('finish-name').textContent=finish.name;
  document.querySelectorAll('[data-finish]').forEach((b)=>b.setAttribute('aria-pressed',String(b===button)));
}));
const materials={sand:['#bbaa8d','#d7cbb7','#887964','#c59072'],chalk:['#c9c4b8','#eee9dd','#989183','#a98d79'],olive:['#899076','#d0c8aa','#696c54','#a57d60']};
document.querySelectorAll('[data-material]').forEach((button)=>button.addEventListener('click',()=>{
  const colors=materials[button.dataset.material],room=document.querySelector('.casa-object'); if(!colors||!room)return;
  room.style.background=`linear-gradient(90deg,${colors[0]} 49.5%,${colors[1]} 50%)`;
  room.style.setProperty('--floor',colors[2]);room.querySelector('i').style.background=`linear-gradient(${colors[3]},#765c4c)`;
  room.querySelector('em').style.background=colors[1];
  document.querySelectorAll('[data-material]').forEach((b)=>b.setAttribute('aria-pressed',String(b===button)));
}));
const pin=document.querySelector('.map-pin'); if(pin)pin.addEventListener('click',()=>{const copy=document.querySelector('.isola-page .project-story p'); if(copy)copy.textContent='Cala Luma is a narrow footpath through wild thyme, opening onto a crescent of pale sand. Arrive before noon, swim until the cliffs turn gold, then follow the coast inland for grilled peaches and cold water at the old stone terrace.';document.querySelector('.isola-page .project-story .eyebrow').textContent='01 — CALA LUMA · SELECTED';});
const canvas=document.querySelector('#stars'); if(canvas){const ctx=canvas.getContext('2d');let w,h,points=[];function resize(){const dpr=Math.min(devicePixelRatio||1,2),r=canvas.getBoundingClientRect();w=r.width;h=r.height;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);points=Array.from({length:115},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.4+.25,a:Math.random()*.65+.15,p:Math.random()*6.28}));}function draw(t){ctx.clearRect(0,0,w,h);for(const s of points){ctx.globalAlpha=s.a*(.7+.3*Math.sin(t*.0007+s.p));ctx.fillStyle='#f4dfc2';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;requestAnimationFrame(draw)}resize();new ResizeObserver(resize).observe(canvas.parentElement);requestAnimationFrame(draw)}
