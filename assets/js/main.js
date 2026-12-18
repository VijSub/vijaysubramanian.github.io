// Sample a tube around a parametric curve and project it onto the canvas.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const { sin, cos, PI, hypot } = Math;
const curves = [
  ['Trefoil knot', t => [sin(t)+2*sin(2*t), cos(t)-2*cos(2*t), -sin(3*t)], .65],
  ['Twisted ring', t => [2*cos(t), 2*sin(t), 1.4*sin(3*t)], .65],
  ['Figure eight', t => [2.6*cos(t), 1.6*sin(2*t), sin(t)], .64]
];
let selected = 0;
let angle = .36;
let points = [];

function build() {
  const [name, curve, radius] = curves[selected];
  document.querySelector('figcaption span').textContent = 'Fig. 0' + (selected+1) + ' / ' + name;
  points = [];
  for (let i=0; i<270; i++) {
    const t = i*2*PI/270;
    const [x,y,z] = curve(t);
    const [a,b,c] = curve(t+.001);
    const yaw = Math.atan2(b-y,a-x);
    const pitch = Math.atan2(c-z,hypot(a-x,b-y));
    for (let j=0; j<38; j++) {
      const u = j*2*PI/38;
      const r = radius*cos(u);
      const s = radius*sin(u);
      points.push([x-r*sin(yaw)-s*cos(yaw)*sin(pitch),
        y+r*cos(yaw)-s*sin(yaw)*sin(pitch), z+s*cos(pitch), i<82]);
    }
  }
  draw();
}

function draw() {
  const w = canvas.width, h = canvas.height;
  const ca = cos(angle), sa = sin(angle);
  const projected = points.map(([x,y,z,orange]) => {
    const u = x*ca-z*sa, depth = z*ca+x*sa;
    return [u, y*.94+depth*.34, depth*.94-y*.34, orange];
  });
  const xs = projected.map(p=>p[0]), ys = projected.map(p=>p[1]);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  const scale = .94*Math.min(w/(right-left),h/(bottom-top));
  ctx.clearRect(0,0,w,h);
  projected.sort((a,b)=>a[2]-b[2]);
  for (const [x,y,z,orange] of projected) {
    ctx.fillStyle = orange ? '#ff5017' : '#151613';
    ctx.globalAlpha = Math.min(1,.76+z*.13);
    ctx.beginPath();
    ctx.arc(w/2+(x-(left+right)/2)*scale,h/2+(y-(top+bottom)/2)*scale,3.8+z*.6,0,2*PI);
    ctx.fill();
  }
}
build();
document.querySelector('#shape').onclick = () => {
  selected = (selected+1)%curves.length;
  build();
};
let start, frame;
canvas.style.touchAction = 'pan-y';
canvas.onpointerdown = e => {
  canvas.setPointerCapture(e.pointerId);
  start = e.clientX;
};
canvas.onpointermove = e => {
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  angle += (e.clientX-start)*.012;
  start = e.clientX;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(draw);
};

// Birthday probability under the uniform 365-day model.
const slider = document.querySelector('#people');
const chances = [0,0];
const position = n => [(n-2)*320/58,100*(1-chances[n])];
for (let n=2; n<=60; n++) {
  chances[n] = 1-(1-chances[n-1])*(366-n)/365;
}
document.querySelector('#curve').setAttribute('d','M'+chances.slice(2).map((_,i)=>position(i+2)).join(' L'));
function updateChart() {
  const n = Number(slider.value);
  const [x,y] = position(n);
  document.querySelector('output').value = (100*chances[n]).toFixed(1)+'%';
  document.querySelector('#count').textContent = n+' people';
  document.querySelector('#point').setAttribute('cx',x);
  document.querySelector('#point').setAttribute('cy',y);
  document.querySelector('#guide').setAttribute('d','M0 '+y+' H'+x+' V100');
}
slider.oninput = updateChart;
updateChart();

// Layered outlines of the headset.
const shell = document.querySelector('#shell');
for (let i=10; i>=0; i--) {
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d','M-110 -24 Q-108 -51 -80 -52 Q0 -60 80 -52 Q108 -51 110 -24 L117 29 Q118 57 88 58 L46 58 Q27 58 16 43 Q0 26 -16 43 Q-27 58 -46 58 L-88 58 Q-118 57 -117 29Z');
  path.setAttribute('transform','translate('+(-i*1.6)+' '+(10-i*2.7)+')');
  path.setAttribute('fill','#222427');
  path.setAttribute('stroke-width',i ? '1' : '3');
  shell.append(path);
}
