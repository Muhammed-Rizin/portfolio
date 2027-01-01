import type { AnswerBlock } from "./blocks";
import type { TechId } from "@/lib/content/technologies";
export type Reference = {
  id: string;
  title: string;
  url: string;
  path?: string;
  icon?: string;
  technologies?: TechId[];
};
export interface Entry {
  id: string;
  title: string;
  text: string;
  sources: Reference[];
  aliases?: string[];
  role?: string;
  ml?: string;
  services?: { name: string; description: string; ml: string }[];
  stats?: {
    observed: string;
    fallback: boolean;
    levels: { level: string; count: number }[];
  };
  status?: "Ongoing" | "Live";
  detail?: string;
  stack?: string;
  metric?: string;
  contribution?: string;
}
export type ChatEvent =
  | {
      type: "meta";
      mode: "portfolio" | "model";
      sources: Reference[];
      blocks: AnswerBlock[];
      fallback: string;
      follow: string[];
    }
  | { type: "delta"; text: string }
  | { type: "done" | "error" };
