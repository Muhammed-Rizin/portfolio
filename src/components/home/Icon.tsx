import Image from "next/image";
export const technologyNames = {
  react: "React",
  node: "Node.js",
  express: "Express",
  mongo: "MongoDB",
  typescript: "TypeScript",
  aws: "AWS",
  docker: "Docker",
  firebase: "Firebase",
} as const;
export type TechId = keyof typeof technologyNames;
export function Icon({
  id,
  label = technologyNames[id],
  size = 24,
}: {
  id: TechId;
  label?: string;
  size?: number;
}) {
  return (
    <span
      className={`technology-icon icon-${id}`}
      style={{ width: id === "aws" ? size * 1.35 : size, height: size }}
      title={technologyNames[id]}
    >
      <Image src={`/icons/tech/${id}.svg`} fill sizes="40px" alt={label} />
      {id === "aws" && (
        <Image
          className="aws-dark"
          src="/icons/tech/aws-dark.svg"
          fill
          sizes="40px"
          alt={label}
        />
      )}
    </span>
  );
}
