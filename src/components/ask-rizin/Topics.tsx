import { useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  ChevronRight,
  Code2,
  Folder,
  Link2,
  List,
  UserRound,
} from "lucide-react";
import { topics, descriptions, type Topic } from "./questions";
const icons = [BriefcaseBusiness, Folder, Code2, Link2];
export function Topics({ ask }: { ask: (value: string) => void }) {
  const [view, setView] = useState<Topic | "topics" | "home">("home");
  const back = () => setView(view === "topics" ? "home" : "topics");
  return (
    <section className="ask-topics" key={view}>
      {view !== "home" && (
        <button className="ask-back" onClick={back}>
          <ArrowLeft />
          {view === "topics" ? "Back to chat" : "All topics"}
        </button>
      )}
      <h2>
        {view === "home"
          ? "How can I help?"
          : view === "topics"
            ? "Explore questions"
            : view}
      </h2>
      {view === "home" && (
        <p>Ask me about Rizin’s experience, projects and technical skills.</p>
      )}
      {view === "topics" ? (
        <div className="ask-directory">
          {(Object.keys(topics) as Topic[]).map((t, i) => {
            const Icon = [UserRound, ...icons][i];
            return (
              <button key={t} onClick={() => setView(t)}>
                <Icon />
                <span>
                  {t}
                  <small>{descriptions[t]}</small>
                </span>
                <ChevronRight />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="ask-options">
          {(view === "home" ? topics.Overview.slice(1) : topics[view]).map(
            (q, i) => {
              const Icon = icons[i % icons.length];
              return (
                <button key={q} onClick={() => ask(q)}>
                  <Icon />
                  {q}
                  <ChevronRight />
                </button>
              );
            },
          )}
        </div>
      )}
      {view === "home" && (
        <button className="ask-more" onClick={() => setView("topics")}>
          <List />
          More questions
          <ChevronRight />
        </button>
      )}
    </section>
  );
}
