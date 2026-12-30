import type { Metadata } from "next";
import { ResumeViewer } from "@/components/resume/ResumeViewer";
import { getPublishedPortfolio } from "@/lib/content/portfolio";
import "@/components/navigation/header.css";
import "@/components/resume/resume.css";

export const metadata: Metadata = {
  title: "Résumé · Muhammed Rizin Azeez",
  alternates: { canonical: "/resume" },
  openGraph: {
    title: "Résumé · Muhammed Rizin Azeez",
    url: "/resume",
    images: ["/opengraph-image.png"],
  },
};

export default async function Resume() {
  const { resume } = await getPublishedPortfolio();
  return (
    <main id="main" className="document-viewer" aria-label="Résumé">
      <ResumeViewer pdf={resume.pdf} download={resume.download} />
      <noscript>
        <a href={resume.pdf}>Open the original PDF</a>
      </noscript>
    </main>
  );
}
