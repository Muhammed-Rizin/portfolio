"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger, useGSAP);

export function StackMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".stack-layer", {y:7, duration:.5, stagger:.09});
      const flow = gsap.timeline({repeat:-1, paused:true, repeatDelay:.6});
      gsap.utils.toArray<HTMLElement>(".connector i", root.current).forEach((dot,i) => {
        flow.fromTo(dot,{y:0,opacity:0},{opacity:1,duration:.15},i*1.15)
          .to(dot,{y:14,duration:.5},i*1.15+.15).to(dot,{opacity:0,duration:.18},i*1.15+.65);
      });
      const trigger = ScrollTrigger.create({trigger:root.current,start:"top bottom",end:"bottom top",onToggle:self=>flow.paused(!self.isActive || document.hidden)});
      const sync = () => { flow.paused(!trigger.isActive || document.hidden); };
      sync(); document.addEventListener("visibilitychange",sync);
      return () => document.removeEventListener("visibilitychange",sync);
    });
    return () => media.revert();
  },{scope:root});
  return <aside ref={root} className="stack" aria-label="Engineering technology stack">{children}</aside>;
}
