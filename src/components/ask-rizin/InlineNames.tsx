import Image from "next/image";
import { lookupIcon, pattern } from "../iconRegistry";
export function NameIcon({ name }: { name: string }) {
  const entry = lookupIcon(name);
  if (!entry) return null;
  if ("glyph" in entry) return <entry.glyph aria-hidden="true" />;
  return (
    <Image
      src={entry.src}
      alt=""
      width={15}
      height={15}
      className={entry.tone ? "ask-" + entry.tone + "-icon" : undefined}
      unoptimized
    />
  );
}
export function InlineNames({ text }: { text: string }) {
  return text.split(pattern).map((part, i) => {
    const name = i % 2 && part !== "x" ? part : undefined;
    return name?.toLowerCase() === "tawk.to" ? (
      <a
        key={i}
        href="https://www.tawk.to/"
        target="_blank"
        rel="noopener noreferrer"
      >
        <NameIcon name={name} /> {part}
      </a>
    ) : name ? (
      <span className="ask-name" key={i}>
        <NameIcon name={name} />
        {"\u00a0"}
        {part}
      </span>
    ) : (
      part
    );
  });
}
