import { useRef } from "react";
import type { ProjectKind } from "@/content/portfolio";
import styles from "./hero.module.css";

type Kind = Exclude<ProjectKind, "hubclaw">;
const orange = "#ff5423", cool = "#bfcde2", dark = "#121721";
const chart = [294, 238, 257, 187, 206, 146, 113, 67];

function drawing(project: Kind) {
  switch (project) {
    case "dashboard":
      return [
        <g key="line" stroke={orange} fill={orange}>
          <polyline points={chart.map((y,i)=>`${65+48*i},${y}`).join(" ")} strokeWidth="5" fill="none"/>
          {chart.map((y,i)=><circle key={i} cx={65+i*48} cy={y} r="7" fill="white" strokeWidth="4"/>)}
        </g>,
        <g key="chart">
          {chart.map((y,i)=><g key={i} transform={`translate(${48+i*48} ${y+22})`}>
            <rect width="34" height={367-y} fill={i===7||i===5 ? "#af350c" : dark} rx="3"/>
            <path d="M0 0h34l10-8H10Z" fill={i===7||i===5 ? orange : cool}/>
            <path d={`M7 8v${350-y}m10 0v-${350-y}m10 0v${350-y}`} opacity=".48"/>
          </g>)}
        </g>,
        <g key="funds"><rect x="31" y="393" width="412" height="52" rx="8"/>
          <text x="134" y="425">LP / FUND INDEX</text><path d="M240 418h171" strokeDasharray="5 4" strokeWidth="12" stroke={orange}/></g>
      ];
    case "sat":
      return [
        <g key="screen"><rect x="108" y="43" width="247" height="108" rx="13"/>
          <text x="231" y="83">SAT / MATH</text><text x="231" y="122" fontSize="26" fill={orange}>2x + 5 = 17</text>
          <path d="M51 119l10-36 10 36v308H51Z" fill={orange}/></g>,
        <g key="keys"><rect x="108" y="156" width="247" height="239" rx="10"/>
          {Array.from("ABCD789÷456×123−0.=+").map((key,i)=>
            <g key={key} transform={`translate(${118+i%4*58} ${165+Math.floor(i/4)*45})`}>
              <rect width="52" height="39" rx="5" fill={key==="="||key==="C"?orange:"#303a4b"}/>
              <text x="26" y="26">{key}</text>
            </g>)}</g>,
        <g key="score"><rect x="108" y="400" width="247" height="52" rx="9"/>
          <path d="M128 427H335" stroke={orange} strokeWidth="18" strokeDasharray="7 4"/></g>
      ];
    case "polyglot":
      return [
        <g key="source"><rect x="32" y="42" width="284" height="132" rx="12"/>
          <text x="174" y="76">main.js</text><text x="174" y="111">{"function add(a, b) {"}</text>
          <text x="174" y="139">{"return a + b; }"}</text></g>,
        <g key="translation"><path d="M85 174Q38 248 154 248H315Q433 248 377 324" fill="none" strokeWidth="9" stroke={orange}/>
          <rect x="148" y="204" width="168" height="84" rx="25"/>
          <text x="232" y="259" fontSize="35" fill={orange}>{"</>"}</text></g>,
        <g key="target" stroke={orange}><rect x="143" y="324" width="284" height="132" rx="12"/>
          <text x="285" y="358" fill={orange}>main.py</text><text x="285" y="393">def add(a, b):</text>
          <text x="285" y="421">return a + b</text></g>
      ];
    case "assembly":
      return [
        <g key="crt"><rect x="58" y="47" width="350" height="234" rx="28" fill="#657183"/>
          <rect x="75" y="64" width="264" height="200" rx="15"/>
          {["MOV EAX, 4","MOV EBX, 2","ADD EAX, EBX","> EAX = 0x06"].map((line,i)=>
            <text key={line} x="207" y={108+i*39} fill={orange}>{line}</text>)}
          <circle cx="373" cy="218" r="16"/><path d="M355 90h36m-36 10h36m-36 10h36" /></g>,
        <g key="console"><rect x="45" y="288" width="376" height="53" rx="9"/>
          <text x="110" y="321">EXEC</text><path d="M169 313h210" stroke={orange} strokeDasharray="6 7" strokeWidth="14"/></g>,
        <g key="keyboard"><path d="M65 359H400L437 447H28Z"/>
          {[0,1,2,3].map(i=><path key={i} d={`M${78-i*6} ${374+19*i}h${314+i*12}`} strokeWidth="14" strokeDasharray="15 4"/>)}</g>
      ];
    case "scheduler":
      return [
        <g key="processes">{Array.from({length:6},(_,i)=>
          <g key={i} transform={`translate(232 251) rotate(${i*60+30}) translate(0 -153) rotate(${-i*60-30})`}>
            <circle r="43" strokeWidth="6"/><circle r="33" stroke={orange}/><text y="6">P{i+1}</text>
          </g>)}</g>,
        <g key="clock" transform="translate(232 251)"><circle r="74" stroke={orange} strokeWidth="8"/>
          <circle r="59" strokeDasharray="2 5" strokeWidth="7"/><path d="M-27-31L0 0H47" fill="none" strokeWidth="7" stroke={orange}/></g>,
        <g key="bus" transform="translate(232 251)" fill="none"><circle r="208" strokeWidth="5"/><circle r="216" stroke={orange}/>
          {Array.from({length:6},(_,i)=><path key={i} transform={`rotate(${i*60+30})`} d="M0-78V-109" strokeWidth="8" stroke={orange}/>)}</g>
      ];
  }
}

// Keep project navigation and part selection available even when WebGL is disabled.
export function ProjectDiagram({ project, selected, select }: {
  project: Kind; selected: number | null; select: (i: number | null) => void;
}) {
  const drag = useRef<{ x: number; moved: boolean; index: number } | null>(null);
  return <svg className={styles.diagram} viewBox="0 0 614 520" aria-hidden="true"
    stroke={cool} strokeWidth="2" fill={dark} textAnchor="middle"
    onPointerDown={e=>{
      if (!e.isPrimary || e.button !== 0) return;
      const target = (e.target as Element).closest("[data-part]");
      drag.current = { x: e.clientX, moved: false, index: Number(target?.getAttribute("data-part") ?? -1) };
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e=>{
      if (!drag.current || !e.isPrimary) return;
      const dx = e.clientX - drag.current.x;
      if (Math.abs(dx) > 5) drag.current.moved = true;
      if (drag.current.moved) e.currentTarget.style.transform = `perspective(800px) rotateY(${Math.max(-40,Math.min(40,dx*.25))}deg)`;
    }}
    onLostPointerCapture={e=>{
      drag.current = null;
      e.currentTarget.style.transform = "";
    }}
    onPointerUp={e=>{
      if (e.isPrimary && drag.current && !drag.current.moved) select(drag.current.index < 0 ? null : drag.current.index);
    }}>
    {drawing(project).map((part,i)=><g key={i} data-part={i} opacity={selected===null || i===selected ? 1 : .38}>
      {part}<path d={`M450 ${95+i*145}h47`} stroke={orange}/>
    </g>)}
  </svg>;
}
