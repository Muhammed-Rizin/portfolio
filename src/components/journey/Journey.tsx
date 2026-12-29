"use client";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Pause, Play } from "lucide-react";
import type { Milestone } from "@/lib/content/milestones";
import "./journey.css";

const step = 150;
const point = (i:number) => ({ x:75+i*step, y:i%2 ? 146 : 86 });
export function Journey({ stops }: { stops:readonly Milestone[] }) {
  const [active,setActive] = useState(0);
  const [paused,setPaused] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const route = useRef<SVGPathElement>(null);
  const marker = useRef<SVGGElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const timeline = useRef<gsap.core.Timeline>(null);
  const manual = useRef(false);
  const width = Math.max(1,stops.length)*step;
  const path = stops.map((_,i) => {
    const p=point(i), prev=point(i-1);
    return i ? `C ${prev.x+72} ${prev.y}, ${p.x-72} ${p.y}, ${p.x} ${p.y}` : `M ${p.x} ${p.y}`;
  }).join(" ");
  function center(i:number, smooth:boolean) {
    const el=viewport.current;
    if(el) el.scrollTo({left:(i+.5)*el.scrollWidth/stops.length-el.clientWidth/2,behavior:smooth?"smooth":"instant"});
  }
  useGSAP(() => {
    const el=viewport.current;
    if (!route.current || !el || stops.length<2) return;
    const geometry=route.current;
    const length=geometry.getTotalLength();
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const tl=gsap.timeline({repeat:-1,paused:true});
    timeline.current=tl;
    let visible=false;
    const sync=()=>{tl.paused(manual.current || media.matches || !visible || document.hidden || el.matches(":hover,:focus-within"));};
    const position={fraction:0};
    const draw=()=>{
      const location=geometry.getPointAtLength(position.fraction*length);
      marker.current?.setAttribute("transform",`translate(${location.x} ${location.y})`);
      trail.current?.setAttribute("stroke-dasharray",`${position.fraction} 1`);
    };
    stops.forEach((_,i)=>{
      tl.addLabel(String(i)).call(()=>{setActive(i); if(visible && !manual.current) center(i,!media.matches);})
        .to({}, {duration:2.5});
      if(i<stops.length-1) tl.to(position,{fraction:(i+1)/(stops.length-1),duration:1.25,ease:"power1.inOut",onUpdate:draw});
    });
    tl.eventCallback("onRepeat",()=>{position.fraction=0;draw();});
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.45});
    observer.observe(el);
    const events=["mouseenter","mouseleave","focusin","focusout"];
    events.forEach(e=>el.addEventListener(e,sync));
    document.addEventListener("visibilitychange",sync);media.addEventListener("change",sync);
    return ()=>{observer.disconnect();events.forEach(e=>el.removeEventListener(e,sync));document.removeEventListener("visibilitychange",sync);media.removeEventListener("change",sync);tl.kill();};
  },{dependencies:[stops]});
  function stop() {manual.current=true;setPaused(true);timeline.current?.pause();}
  function select(i:number) {stop();timeline.current?.seek(String(i));setActive(i);center(i,false);}
  if (!stops.length) return null;
  return <section className="section journey" id="journey"><div className="section-head"><h2>Engineering journey</h2>
    {stops.length>1 && <button className="journey-toggle" aria-label={paused?"Resume automatic journey":"Pause automatic journey"} onClick={()=>{if(paused){manual.current=false;setPaused(false);timeline.current?.play();}else stop();}}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>}</div>
    <div className="journey-view" ref={viewport} onTouchStart={stop}><div className="journey-track" style={{minWidth:width}}>
      <svg viewBox={`0 0 ${width} 234`} preserveAspectRatio="none" aria-hidden="true"><path className="ribbon" d={path}/><path className="route" ref={route} d={path}/><path className="traveled" ref={trail} d={path} pathLength="1" strokeDasharray="0 1"/>
        {stops.map((s,i)=><circle key={s.title} cx={point(i).x} cy={point(i).y} r="4" fill="var(--canvas)" stroke="var(--trace)" strokeWidth="1.5"/>)}
        <g ref={marker} transform="translate(75 86)"><circle r="11" fill="var(--select)" stroke="var(--trace)"/><circle r="4" fill="var(--trace)"/></g></svg>
      {stops.map((s,i)=><button className={`stop ${i%2?"below":"above"}`} key={s.title} style={{left:`${100*(i+.5)/stops.length}%`}} aria-label={s.year+" ? "+s.title+". "+s.description} aria-pressed={active===i} onClick={()=>select(i)}><small>{s.year}</small><strong>{s.title}</strong></button>)}</div></div>
    <p className="journey-copy" aria-live={paused?"polite":"off"}>{stops[active].description}</p>
    <noscript><ol>{stops.map(s=><li key={s.title}>{s.year} · {s.title} — {s.description}</li>)}</ol></noscript>
  </section>;
}
