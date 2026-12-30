import Image from "next/image";
import {
  Database,
  Workflow,
  ChartNoAxesColumnIncreasing,
  ArrowRight,
} from "lucide-react";
import type { lab } from "@/lib/content/practice";
import "./lab.css";
export function Lab({ items, github }: { items: typeof lab; github: string }) {
  return (
    <section id="lab" className="section">
      <div className="section-head">
        <h2>Independent lab</h2>
        <a
          target="_blank"
          rel="noopener noreferrer"
          className="text-link"
          href={github}
        >
          GitHub profile ↗
        </a>
      </div>
      <div className="lab-grid">
        {items.map((item) => (
          <article key={item.id}>
            <div className="lab-art">
              {item.id === "vault" ? (
                <Image
                  src="/projects/link-vault/dashboard.webp"
                  width={650}
                  height={400}
                  alt="Link Vault dashboard preview from the project repository"
                  sizes="(max-width:750px) 95vw, 525px"
                />
              ) : (
                <div className="model">
                  <strong>Land Price Predictor</strong>
                  <div className="model-flow">
                    <span>
                      <Database />
                      Kannur dataset
                    </span>
                    <ArrowRight />
                    <span>
                      <Workflow />
                      Scikit-learn model
                    </span>
                    <ArrowRight />
                    <span>
                      <ChartNoAxesColumnIncreasing />
                      Price estimate
                    </span>
                  </div>
                </div>
              )}
            </div>
            <h3>
              <a target="_blank" rel="noopener noreferrer" href={item.url}>
                {item.id === "vault" && (
                  <Image
                    src="/projects/link-vault/icon.png"
                    width={18}
                    height={18}
                    alt=""
                    className="lab-icon"
                  />
                )}
                {item.title} ↗
              </a>
            </h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
