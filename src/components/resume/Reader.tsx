"use client";
import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function Reader({ pdf, zoom }: { pdf: string; zoom: number }) {
  const [pages, setPages] = useState(0);
  const [width, setWidth] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = viewport.current;
    if (!root) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.floor(entry.contentRect.width)),
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  const pageWidth = Math.floor(width * zoom);
  const failure = (
    <p role="alert">
      Document preview unavailable. <a href={pdf}>Open the original PDF</a>.
    </p>
  );
  return (
    <div
      className="reader-scroll"
      role="region"
      aria-label="Résumé pages"
      tabIndex={0}
    >
      <div className="reader-width" ref={viewport} />
      <Document
        file={pdf}
        onLoadSuccess={({ numPages }) => setPages(numPages)}
        error={failure}
        loading={
          <p className="document-loading" role="status">
            Loading document…
          </p>
        }
      >
        {pageWidth > 0 &&
          Array.from({ length: pages }, (_, index) => (
            <div
              className="reader-paper"
              key={index}
              style={{ width: pageWidth }}
              aria-label={`Page ${index + 1} of ${pages}`}
            >
              <Page
                pageNumber={index + 1}
                width={pageWidth}
                renderAnnotationLayer={false}
                error={failure}
                loading={
                  <span className="document-loading" role="status">
                    Rendering page {index + 1}…
                  </span>
                }
              />
            </div>
          ))}
      </Document>
    </div>
  );
}
