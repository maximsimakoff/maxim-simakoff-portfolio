import type * as THREE from "three";
import type { ProjectKind } from "@/content/portfolio";
import { kit, metal, type Point } from "./model-kit";

// Each part corresponds to one callout in the project's content, in reading order.
function dashboard() {
  const { ink, slate, steel, brass, black, ember, hot, white, frost, animations,
    part, group, box, drum, dot, path, stamp, bolt, finish } = kit();
  const history = part([158, 180, 38], [0, 54, -38]);
  const columns = part([171, 10, 18], [0, 0, 0]);
  const funds = part([184, -130, 71], [0, -44, 22]);

  const values = [52, 91, 78, 158, 132, 191, 232, 274];
  const line: Point[] = [];
  values.forEach((h, i) => {
    const x = -157.5 + i * 45;
    const tower = group(columns, [x, -120, 0]);
    const lit = i === 7 || i === 5;
    box(tower, lit ? ember : slate, [0,h/2,0], [33,h,75], 3);
    box(tower, lit ? hot : steel, [0,h-3,0], [34,5,76], 1.8);
    box(tower, lit ? white : frost, [0,h+.2,0], [29,1,68]);
    for (let k = -2; k <= 2; k++) {
      box(tower, lit ? brass : ink, [k*5,h/2,37.6], [2,h-13,1]);
      box(tower, lit ? hot : ink, [16.55,h/2,k*13], [1,h-12,7]);
    }
    for (let y = 16; y < h-10; y += 16) box(tower, lit ? white : steel, [12,y,38], [3,1,.5]);
    const p: Point = [x, h-94, 38];
    line.push(p);
    dot(history, hot, p, 6.5);
    dot(history, white, [x,h-93,41], 4);
    box(funds, black, [x,-119,0], [39,4,85], 2);
    box(funds, i === 7 ? hot : steel, [x,-116,52], [24,1,2]);
    animations.push(time => {
      tower.scale.y = 1 + .033 * Math.sin(1.6*time - i*.7);
    });
  });
  path(history, hot, line, 2.8);
  path(history, white, line.map(([x,y,z]) => [x,y+1,z+2]), 1);
  const tracer = dot(history, white, line[0], 6);
  tracer.userData.moving = true;
  animations.push(time => {
    const t = time * 1.55 % 7, i = Math.floor(t);
    tracer.position.set(...line[i]).multiplyScalar(1-t+i);
    const [x,y,z] = line[i+1];
    tracer.position.x += x*(t-i);
    tracer.position.y += y*(t-i);
    tracer.position.z += z*(t-i)+2;
  });

  box(funds, ink, [0,-142,0], [395,41,166], 10);
  box(funds, steel, [0,-124,0], [392,6,163], 3);
  box(funds, hot, [0,-151,0], [395,2,166], 1);
  box(funds, black, [0,-164,0], [375,9,148], 4);
  for (const x of [-185,185]) for (const z of [-68,68]) bolt(funds, [x,-120,z]);
  stamp(funds, [-96,-138,83.5], 154, 15, "LP  /  FUND INDEX");
  for (let i=0; i<26; i++) box(funds, i<19 ? hot : slate, [19+i*5,-138,83], [3,8,1]);
  for (let i=0; i<3; i++) drum(funds, brass, [160+i*8,-138,83], 2.6, 2).rotation.x = Math.PI/2;
  return finish(.39, .36, 1.04);
}

function calculator() {
  const { ink, slate, steel, black, brass, ember, hot, white, animations, part,
    group, box, drum, face, stamp, bolt, batch, finish } = kit();
  const display = part([107,22,-132], [0,44,-93]);
  const keys = part([110,20,24], [0,0,0]);
  const progress = part([106,22,167], [0,10,77]);
  const shell = metal(0x8895a9, .74);
  const ivory = metal(0xc7cfdb, .24);
  box(keys, ink, [0,-14,0], [236,41,398], 18);
  box(keys, shell, [0,3,0], [235,11,397], 5);
  box(keys, black, [0,9,14], [217,4,244], 2);
  for (const x of [-106,106]) for (const z of [-184,184]) bolt(keys,[x,9,z]);
  for (let i=0; i<20; i++) box(keys, black, [118,-14,-151+i*6], [1,14,3]);

  box(display, ink, [0,14,-137], [216,14,104], 7);
  box(display, black, [0,21,-137], [199,4,87], 2);
  face(display, [0,23.3,-137], 190, 79, (ctx,w,h) => {
    ctx.fillStyle = "#23120d";
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle = "#ff6528";
    ctx.font = "bold 10px monospace";
    ctx.fillText("SAT   /   MATH", 8, 13);
    ctx.fillText("08/22", 151,13);
    ctx.fillRect(8,19,174,.7);
    ctx.shadowColor = "#ff4b07";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#ffb978";
    ctx.font = "bold 24px monospace";
    ctx.fillText("2x + 5 = 17", 13, 50);
    ctx.font = "bold 13px monospace";
    ctx.fillText("x = ?", 13, 69);
    ctx.fillStyle = "#ff5c1e";
    ctx.fillRect(59,59,8,12);
  }, true);

  const rows = ["A B C D", "7 8 9 ÷", "4 5 6 ×", "1 2 3 −", "0 . = +"];
  rows.forEach((row,r) => row.split(" ").forEach((label,c) => {
    const x = (c-1.5)*51, z = -59+r*42;
    const key = group(keys,[x,13,z]);
    const active = (r === 0 && c === 2) || label === "=";
    const pale = r > 0 && c < 3 && !active;
    box(key, ink, [0,3,0], [46,12,37], 4);
    box(key, active ? ember : pale ? ivory : slate, [0,10,0], [44,13,35], 5);
    stamp(key, [0,17,0], 31, 22, label, true, pale ? "#151d2b" : "#ffffff");
    if (label === "6" || label === "=") animations.push(time => {
      const phase = time * 2 - (label === "6" ? 2 : 3.4);
      key.position.y = 13 - 5 * Math.pow(Math.max(0, Math.cos(phase)), 10);
    });
  }));
  box(progress, ink, [0,15,163], [209,13,44], 5);
  stamp(progress, [-77,22,163], 42, 13, "SCORE", true);
  for (let i=0; i<20; i++) {
    box(progress, i<15 ? (i===14 ? white : hot) : slate, [-46+i*7.25,22,163], [4.7,2,19]);
  }
  // Sharpened hexagonal pencil alongside the keypad.
  const pencil = group(keys, [-150,19,6]);
  pencil.rotation.y = -.09;
  pencil.rotation.x = -Math.PI/2;
  drum(pencil, ember, [0,0,0], 11, 285, 6);
  for (let j=0; j<5; j++) drum(pencil, j%2 ? brass : steel,[0,-143-j*4,0],11.5,4,24);
  drum(pencil, ivory,[0,-169,0],10,17);
  for (let i=0; i<18; i++) drum(pencil, i<13 ? brass : black, [0,143+i*2,0], 11-i*.61, 2, 6);
  batch(pencil);
  return finish(-.23, 1.05, 1.05);
}

function polyglot() {
  const { ink, slate, steel, black, ember, brass, hot, white, frost, animations,
    part, group, box, drum, ring, dot, path, face, batch, finish } = kit();
  const source = part([48,151,-33], [-40,35,-8]);
  const router = part([92,0,0], [0,0,0]);
  const output = part([196,-116,38], [40,-35,8]);

  function terminal(parent: THREE.Group, at: Point, js: boolean) {
    const screen = group(parent,at);
    screen.rotation.y = js ? .3 : -.08;
    screen.rotation.x = -.14;
    box(screen, slate, [0,0,-6], [250,131,31], 10);
    box(screen, js ? steel : ember, [0,0,4], [250,130,7], 3);
    box(screen, ink, [0,0,11], [247,128,12], 5);
    box(screen, black, [0,0,17], [232,113,3], 1);
    for (let i=0; i<12; i++) box(screen, black, [125,-39+i*7,-8], [1,3,15]);
    for (let i=0; i<3; i++) dot(screen, i ? slate : js ? frost : hot, [-104+i*10,43,19], 3);
    face(screen, [0,0,19], 225, 108, (ctx,w) => {
      const accent = js ? "#a1d7ff" : "#ff7239";
      ctx.fillStyle = accent;
      ctx.font = "bold 13px monospace";
      ctx.fillText(js ? "main.js" : "main.py", 150, 15);
      ctx.fillRect(0,23,w,1);
      ctx.font = "bold 15px monospace";
      const lines = js ? ["function add(a, b) {", "  return a + b;", "}"] : ["def add(a, b):", "    return a + b"];
      lines.forEach((line,i) => {
        ctx.fillStyle = "#697992";
        ctx.fillText(String(i+1),5,46+22*i);
        ctx.fillStyle = i === 0 ? accent : "#e0ecff";
        ctx.fillText(line,26,46+22*i);
      });
      ctx.fillStyle = accent;
      ctx.fillRect(js ? 39 : 26,78,8,15);
    });
    batch(screen);
  }
  terminal(source,[-73,128,-32],true);
  terminal(output,[73,-128,32],false);

  // A bundle of fibres carries tokens through the horizontal converter.
  const barrel = group(router,[0,0,0]);
  barrel.rotation.z = -Math.PI/2;
  drum(barrel, ink, [0,0,0], 40, 155);
  for (const side of [-1,1]) {
    drum(barrel, brass, [0,side*86,0], 28, 25, 12);
    drum(barrel, steel, [0,side*72,0], 43, 16, 24);
    for (let i=0; i<4; i++) ring(barrel, i===2 ? white : hot, [0,side*(38+i*7),0], 40, 2.5);
    for (let i=0; i<20; i++) {
      const a = i*Math.PI/10;
      box(barrel, slate, [42*Math.sin(a),side*72,42*Math.cos(a)], [5,14,5]).rotation.y = a;
    }
  }
  face(router,[0,5,41],72,34,ctx => {
    ctx.fillStyle="#ff6226";
    ctx.font="bold 32px monospace";
    ctx.fillText("</>",7,27);
  });
  batch(barrel);
  for (const side of [-1,1]) for (let i=-1; i<=1; i++) {
    const mat = side < 0 ? frost : hot;
    const p: Point[] = [[97,i*13,0],[144+i*12, i*11,0],[181+i*12,-33,4],[168+i*13,-75,12],[151+i*14,-113,18]];
    const points: Point[] = p.map(([x,y,z]) => [side*x,side*y,side*z]);
    const wire = path(router, i === 0 ? ember : slate, points, 5.2, true);
    path(router, mat, points.map(([x,y,z])=>[x,y,z+4.5]),1.6,true);
    const packet = dot(router, white, points[0], 6);
    packet.userData.moving = true;
    animations.push(time => {
      const t = (time*.52+i*.25+1)%1;
      wire.getPointAt(side<0 ? 1-t : t,packet.position);
      packet.position.z += 4;
    });
  }
  return finish(.26, .25, .99);
}

function interpreter() {
  const { ink, slate, black, steel, ember, hot, white, animations,
    part, group, box, drum, face, stamp, batch, finish } = kit();
  const crt = part([143,114,-17], [0,46,-30]);
  const console = part([164,-70,80], [0,0,0]);
  const keyboard = part([150,-126,150], [0,-34,46]);
  const enamel = metal(0x9ea6ab,.36);
  const keys = metal(0xd9d5c4,.14);
  // CRT housing, recessed phosphor display, speaker and tuning knobs.
  box(crt, slate, [0,62,-39], [272,203,166], 22);
  box(crt, ink, [0,62,26], [296,218,60], 18);
  box(crt, enamel, [0,62,50], [294,216,29], 14);
  box(crt, ink, [-23,62,65], [229,185,14], 7);
  box(crt, black, [-23,62,71], [214,173,10], 5);
  face(crt,[-23,62,76.4],204,162,(ctx,w,h) => {
    const bg = ctx.createRadialGradient(95,82,0,95,82,128);
    bg.addColorStop(0,"#502012");
    bg.addColorStop(1,"#160c09");
    ctx.fillStyle=bg;
    ctx.fillRect(0,0,w,h);
    ctx.shadowBlur=12;
    ctx.shadowColor="#ff4100";
    ctx.fillStyle="#ff7735";
    ctx.font="bold 13px monospace";
    ctx.fillText("x86  /  TRACE",12,19);
    ctx.fillText("PC 03",152,19);
    ctx.fillRect(12,26,180,1);
    ctx.font="bold 15px monospace";
    ["01  MOV EAX, 4","02  MOV EBX, 2","03  ADD EAX, EBX","04  PUSH EAX"].forEach((s,i)=>{
      ctx.fillStyle=i===2?"#fff2c4":"#ff9050";
      ctx.fillText(s,12,47+i*21);
    });
    ctx.fillStyle="#ff883d";
    ctx.fillText("> EAX = 0x06",12,143);
    ctx.fillStyle="#0003";
    for (let y=0;y<h;y+=3) ctx.fillRect(0,y,w,1);
  });
  const cursor = box(crt,white,[4,-5,77],[8,3,1]);
  animations.push(time=>{cursor.visible=Math.cos(time*5)>-.3;});
  for (let i=0;i<14;i++) box(crt,ink,[116,134-i*4,65],[27,2,1]);
  for (let i=0;i<16;i++) box(crt,black,[136,98,-94+i*7],[1,62,3]);
  for (const y of [53,18]) {
    drum(crt,ink,[116,y,69],13,11,24).rotation.x=Math.PI/2;
    drum(crt,steel,[116,y,75],10,4,24).rotation.x=Math.PI/2;
    box(crt,ink,[116,y+5,77.5],[2,9,1]);
  }
  box(crt,hot,[116,-15,65],[20,5,2]);
  box(console, ink, [0,-52,-12], [250,14,120], 5);
  box(console, enamel, [0,-82,-11], [331,53,184], 9);
  box(console, black, [0,-81,81], [309,35,4], 2);
  stamp(console,[-109,-81,84],71,13,"EXEC");
  for (let i=0;i<16;i++) {
    const lamp=box(console,i%4 ? hot : white,[-65+i*9,-81,84],[5,12,2]);
    lamp.userData.moving=true;
    animations.push(t=>{ lamp.visible = ((Math.floor(t*2)+0x563a) >> i & 1) === 1; });
  }
  box(console, slate, [115,-81,84],[64,22,3],1);
  box(console, black, [115,-81,86],[53,5,2]);
  for (let i=0;i<14;i++) box(console,ink,[166,-81,-72+i*8],[1,23,4]);
  const deck = group(keyboard,[0,-127,137]);
  deck.rotation.x=.19;
  box(deck,ink,[0,-9,0],[303,20,94],8);
  box(deck,enamel,[0,1,0],[302,9,93],4);
  box(deck,black,[0,6,0],[284,2,76]);
  for (let r=0;r<4;r++) for(let i=0;i<15;i++){
    if (r===3 && i>3 && i<10) continue;
    const space=r===3 && i===3;
    box(deck, i===14 ? ember : (r===0 || i===0 ? slate : keys),
      [space ? -20 : (i-7)*18.5,11,(r-1.5)*18], [space ? 126 : 16,10,15], 2);
  }
  batch(deck);
  return finish(.42,.29,.99);
}

function scheduler() {
  const { ink, slate, steel, black, brass, ember, hot, white, frost, animations,
    part, group, box, drum, ring, dot, path, stamp, ticks, batch, finish } = kit();
  const workers = part([115,26,-137],[0,48,0]);
  const clock = part([64,35,-15],[0,0,0]);
  const bus = part([150,-23,143],[0,-48,0]);
  const tau = Math.PI*2;
  // Six worker drums on a common timing ring.
  for (let i=0;i<6;i++) {
    const a=i*tau/6 + .49, x = Math.sin(a), z = Math.cos(a);
    const node = group(workers,[x*158,0,z*158]);
    drum(node,ink,[0,-3,0],42,45,12);
    drum(node,steel,[0,17,0],43,6,12);
    drum(node,slate,[0,22,0],38,6,12);
    drum(node,black,[0,25,0],29,2);
    ring(node,frost,[0,26,0],28,1.3);
    stamp(node,[0,27,0],41,21,`P${i+1}`,true);
    for(let j=0;j<12;j++) {
      const b=tau*j/12;
      box(node,steel,[42*Math.sin(b),-5,42*Math.cos(b)],[5,32,4]).rotation.y=b;
      box(node,hot,[34*Math.sin(b),25,34*Math.cos(b)],[3,1,4]).rotation.y=b;
    }
    batch(node);
    const on = ring(node,hot,[0,27,0],29,2.6);
    const spoke = group(bus,[0,-25,0]);
    spoke.rotation.y=a;
    box(spoke,ink,[0,0,117],[33,13,158],5);
    for (let k=-1;k<=1;k++) {
      path(spoke,k ? steel : hot,[[k*10,7,52],[k*10,7,128]],k ? 2 : 3);
    }
    const packet=dot(spoke,white,[0,9,95],5);
    animations.push(time=>{
      const phase = (time*.9 + i/6)%1;
      packet.position.z=59+phase*61;
      on.visible=phase>.68;
    });
  }
  ring(bus,slate,[0,-25,0],206,8);
  ring(bus,hot,[0,-18,0],206,2);
  ring(bus,steel,[0,-25,0],219,2);
  ticks(bus,215,-21,120,steel);
  const shuttle = group(bus,[0,-15,0]);
  for(let i=0;i<12;i++){
    dot(shuttle,i < 4 ? white : hot,[-206*Math.sin(i*.022),0,206*Math.cos(i*.022)],4-i*.21);
  }
  batch(shuttle);
  drum(clock,ink,[0,0,0],75,65,32);
  for(let j=0;j<4;j++) ring(clock, j===3 ? steel : hot,[0,-21+j*17,0],74,3);
  drum(clock,ember,[0,36,0],70,9);
  drum(clock,black,[0,41,0],58,4);
  ring(clock,white,[0,43,0],58,1.25);
  ticks(clock,51,43,60,brass);
  const dial = group(clock,[0,45,0]);
  for(let i=0;i<3;i++) {
    const needle=group(dial,[0,0,0]);
    needle.rotation.y=tau*i/3;
    box(needle,hot,[0,0,28],[6,4,36],2);
    dot(needle,white,[0,0,44],4);
  }
  drum(clock,steel,[0,46,0],15,7,12);
  drum(clock,hot,[0,51,0],10,4);
  animations.push(t=>{dial.rotation.y=-t*1.3; shuttle.rotation.y=t*.84;});
  return finish(.21,.9,.97);
}

const models = { dashboard, sat: calculator, polyglot, assembly: interpreter, scheduler };
export function buildModel(kind: Exclude<ProjectKind, "hubclaw">) {
  return models[kind]();
}
