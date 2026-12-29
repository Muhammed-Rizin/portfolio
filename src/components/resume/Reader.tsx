"use client";
import { useEffect,useRef,useState } from "react";
import { Document,Page,pdfjs } from "react-pdf";
import { ChevronLeft,ChevronRight, Minus,Plus } from "lucide-react";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc=new URL("pdfjs-dist/build/pdf.worker.min.mjs",import.meta.url).toString();

export default function Reader({pdf}:{pdf:string}) {
  const [count,setCount]=useState(0);
  const [page,setPage]=useState(1);
  const [zoom,setZoom]=useState(1);
  const [width,setWidth]=useState(0);
  const viewport=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=viewport.current;
    if(!el) return;
    const observer=new ResizeObserver(([entry])=>setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return ()=>observer.disconnect();
  },[]);
  const paperWidth=Math.floor(Math.min(width,800)*zoom);
  return <div><div className="pdf-toolbar" role="group" aria-label="Document controls">
    <button aria-label="Previous page" disabled={page<=1} onClick={()=>setPage(page-1)}><ChevronLeft/></button>
    <span aria-live="polite">{count?`Page ${page} of ${count}`:"Loading pages…"}</span>
    <button aria-label="Next page" disabled={page>=count} onClick={()=>setPage(page+1)}><ChevronRight/></button>
    <button aria-label="Zoom out" disabled={zoom<=.75} onClick={()=>setZoom(zoom-.25)}><Minus/></button>
    <span>{Math.round(zoom*100)}%</span><button aria-label="Zoom in" disabled={zoom>=3} onClick={()=>setZoom(zoom+.25)}><Plus/></button><button onClick={()=>setZoom(1)}>Fit width</button>
  </div><div className="paper-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Résumé document">
    <Document file={pdf} onLoadSuccess={({numPages})=>setCount(numPages)} error={<p>Document preview unavailable. <a href={pdf}>Open the original PDF</a>.</p>}
      loading={<p role="status">Loading document…</p>}>{width>0 && <div className="a4-paper" style={{width:paperWidth}}><Page pageNumber={page} width={paperWidth} renderAnnotationLayer={false} /></div>}</Document>
  </div></div>;
}
