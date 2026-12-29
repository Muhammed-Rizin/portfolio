import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/navigation/Header";
import { ResumeViewer } from "@/components/resume/ResumeViewer";
import { getPublishedPortfolio } from "@/lib/content/portfolio";
import "@/components/resume/resume.css";
export const metadata:Metadata={title:"Résumé · Muhammed Rizin Azeez",alternates:{canonical:"/resume"},openGraph:{title:"Résumé · Muhammed Rizin Azeez",url:"/resume",images:["/opengraph-image.png"]}};
export default async function Resume() {
  const {resume}=await getPublishedPortfolio();
  return <><Header links={[{href:"/#work",label:"Engineering work"}]}/><main id="main" className="wrap resume-page">
    <Link href="/" className="text-link">← Back to portfolio</Link><div className="section-head"><h1>Résumé</h1>
    <a className="btn primary" href={resume.download}>Download PDF</a></div>
    <ResumeViewer pdf={resume.pdf}/><div className="document-links"><a className="text-link" href={resume.pdf}>Open original PDF ↗</a><a className="text-link" href={resume.drive}>Open in Google Drive ↗</a></div>
  </main></>;
}
