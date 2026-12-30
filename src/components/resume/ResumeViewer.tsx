"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Download, Minus, Plus, ScanLine } from "lucide-react";
import { Logo } from "../brand/Logo";
const Reader = dynamic(()=>import("./Reader"),{ssr:false,loading:()=> <p className="document-loading" role="status">Loading document…</p>});

export function ResumeViewer({ pdf, download }: { pdf:string; download:string }) {
  const [zoom,setZoom] = useState(1);
  return <>
    <header className="reader-tools"><Logo back/>
      <div className="reader-zoom" role="group" aria-label="Document zoom">
        <button aria-label="Zoom out" disabled={zoom<=.5} onClick={()=>setZoom(zoom-.25)}><Minus/></button>
        <output aria-label="Zoom level">{Math.round(zoom*100)}%</output>
        <button aria-label="Zoom in" disabled={zoom>=2.5} onClick={()=>setZoom(zoom+.25)}><Plus/></button>
        <button aria-label="Fit width" title="Fit width" onClick={()=>setZoom(1)}><ScanLine/></button>
      </div>
      <a href={download} target="_blank" rel="noopener noreferrer" aria-label="Download PDF" title="Download PDF"><Download/><span>Download</span></a>
    </header>
    <Reader pdf={pdf} zoom={zoom}/>
  </>;
}
