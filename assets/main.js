'use strict';

// Keep in-page navigation available even when scripts are disabled.
const navigation = document.querySelector('#navigation');
const toggle = document.querySelector('.menu-toggle');
const topbar = document.querySelector('.topbar');
topbar.classList.add('has-menu');
function menu(open) {
  navigation.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  toggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu-icon');
}
toggle.addEventListener('click', () => menu(!navigation.classList.contains('open')));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) menu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navigation.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
topbar.addEventListener('focusout', e => {
  if (e.relatedTarget && !topbar.contains(e.relatedTarget)) menu(false);
});

const copyButton = document.getElementById('copy-email');
if (navigator.clipboard && window.isSecureContext) {
  const status = document.getElementById('copied');
  let statusTimer;
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    const address = document.querySelector('.email-line a');
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Select Copy to copy the address.';
    }
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => status.textContent = '', 3200);
  });
}

// Decorative particle surface. The actual sales series appears in the project preview.
function animateSurface() {
  const box = document.getElementById('terrain');
  const canvas = document.getElementById('wave');
  const context = canvas.getContext('2d');
  const motion = document.getElementById('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let running = !reduced.matches;
  let visible = true;
  let frame, last = 0, phase = .2, shift = 0, goal = 0;
  let w, h, size, columns, rows;
  const { sin, cos, exp, PI } = Math;
  const palette = Array.from({length:48}, (_,i) => {
    const t = i/47;
    return 'rgb('+Math.round(14+28*t)+','+Math.round(27+69*t)+','+Math.round(100+155*t)+')';
  });
  function paint() {
    context.clearRect(0,0,w,h);
    const amp = Math.min(w*.72,h*1.04);
    const twist = .05*sin(phase)+shift*.067;
    for(let j=0;j<=rows;j++) {
      const z = j/rows, s = z-.5;
      const fadeZ = Math.min(1, (1-z)*7, z*8);
      const cosZ = cos(z*PI*2.1+phase*.43);
      const radius = size*(.72+z*.52);
      for(let i=0;i<=columns;i++){
        const x = i/columns;
        const u = x-.1*s;
        const ridge = exp(-((u-.63-.18*s+twist)* (u-.63-.18*s+twist))*33);
        const low = exp(-((u-.23+.14*s-.03*sin(phase*.72))* (u-.23+.14*s-.03*sin(phase*.72)))*51);
        const peak = ridge*(.38+.12*cos(z*4.2-.2+phase*.37)) + low*(.17+.09*sin(z*4.3+phase*.33));
        const bend = .084*sin(9*x+5.1*z+phase*.64)+.06*sin(5.7*x-4.7*z+phase*.53);
        const a = x + .09*s + .024*sin(z*3.8+x*4+phase*.24);
        const b = .17+.345*s-peak+bend+.022*cosZ;
        const X = w*(a*1.09-.035);
        const Y = h*.518+amp*b;
        const fadeX=Math.max(0,Math.min(1,(a-.028)*5.6,(1.04-a)*5.4));
        const tint=Math.max(0,Math.min(1,.63+peak*1.15-.6*z+.23*sin(6*x-2*z+phase*.45)));
        context.fillStyle = palette[Math.round(tint*47)];
        context.globalAlpha = (.64+.32*z)*fadeZ*fadeX;
        context.beginPath();
        context.arc(X,Y,radius*(.92+peak*.48),0,PI*2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
  }
  function fit(){
    const scale=Math.min(window.devicePixelRatio||1,2);
    w=box.clientWidth;h=box.clientHeight;
    if(!w||!h)return;
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    context.setTransform(scale,0,0,scale,0,0);
    columns=Math.round(Math.min(160,Math.max(92,w/5.1)));
    rows=Math.round(columns*.53);size=w/columns*.24;
    paint();
  }
  function tick(now) {
    if(!visible||!running||document.hidden)return;
    if(now-last>44){
      phase+=Math.min(now-last,80)*.0005;
      shift+=(goal-shift)*.065;
      paint();last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function update(){
    cancelAnimationFrame(frame);
    motion.setAttribute('aria-label',running?'Pause animation':'Play animation');
    motion.title=motion.getAttribute('aria-label');
    motion.querySelector('path').setAttribute('d',running?'M7 5v10m6-10v10':'M7 4l9 6-9 6z');
    if(visible&&running&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  motion.hidden=false;
  motion.addEventListener('click',()=>{running=!running;update()});
  box.addEventListener('pointermove',e=>{goal=(e.clientX-box.getBoundingClientRect().left)/w-.5});
  box.addEventListener('pointerleave',()=>goal=0);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',()=>{running=!reduced.matches;update()});
  new ResizeObserver(fit).observe(box);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update()}).observe(box);
  fit();update();
}
animateSurface();
