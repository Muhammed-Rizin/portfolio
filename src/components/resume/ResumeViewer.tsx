"use client";
import dynamic from "next/dynamic";
const Reader=dynamic(()=>import("./Reader"),{ssr:false,loading:()=> <p role="status">Loading document…</p>});
export function ResumeViewer({pdf}:{pdf:string}) { return <Reader pdf={pdf}/>; }
