"use client";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function Reader({ pdf, zoom }: { pdf: string; zoom: number }) {
  const [pages, setPages] = useState(0);
  const [width, setWidth] = useState(0);
  const papers = useRef<Array<HTMLDivElement | null>>([]);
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
  const previousWidth = useRef(0);
  useLayoutEffect(() => {
    const region = viewport.current?.parentElement;
    const previous = previousWidth.current;
    previousWidth.current = pageWidth;
    if (!region || !previous || !pageWidth) return;
    const ratio = pageWidth / previous;
    // The window owns vertical scrolling. Only the paper scales, not page gaps.
    const first = papers.current[0];
    if (first) {
      const toolbar = region
        .closest(".document-viewer")
        ?.querySelector(".reader-tools");
      const top =
        (toolbar?.getBoundingClientRect().bottom ?? 0) -
        first.getBoundingClientRect().top;
      const gap = parseFloat(getComputedStyle(first).marginBottom) || 0;
      const oldHeight = first.getBoundingClientRect().height / ratio;
      const page = Math.floor(Math.max(0, top) / (oldHeight + gap));
      const paperOffset = top - page * gap;
      if (paperOffset > 0) {
        window.scrollBy({
          top: paperOffset * (ratio - 1),
          behavior: "instant",
        });
      }
    }
    const center = region.clientWidth / 2;
    region.scrollTo({
      left: (region.scrollLeft + center) * ratio - center,
      behavior: "instant",
    });
  }, [pageWidth]);
  const failure = (
    <p role="alert">
      Document preview unavailable. <a href={pdf}>Open the original PDF</a>.
    </p>
  );
  return (
    <div
      className={
        pages && pageWidth ? "reader-scroll" : "reader-scroll reader-pending"
      }
      role="region"
      aria-label="Résumé pages"
      tabIndex={0}
    >
      <div className="reader-width" ref={viewport} />
      <Document
        file={pdf}
        onLoadSuccess={({ numPages }) => setPages(numPages)}
        error={failure}
        loading={null}
      >
        {pageWidth > 0 &&
          Array.from({ length: pages }, (_, index) => (
            <div
              ref={(paper) => {
                papers.current[index] = paper;
              }}
              className="reader-paper"
              key={index}
              style={{ width: pageWidth }}
              aria-label={`Page ${index + 1} of ${pages}`}
            >
              <Page
                pageNumber={index + 1}
                width={pageWidth}
                onRenderSuccess={() =>
                  papers.current[index]?.setAttribute("data-ready", "")
                }
                renderAnnotationLayer={false}
                error={failure}
                loading={null}
              />
            </div>
          ))}
      </Document>
    </div>
  );
}
