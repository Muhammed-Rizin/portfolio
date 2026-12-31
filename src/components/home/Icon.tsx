import { techIcon } from "@/lib/content/artwork";
import Image from "next/image";
import { technologyNames, type TechId } from "@/lib/content/technologies";
export { technologyNames, type TechId } from "@/lib/content/technologies";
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
      <Image src={techIcon(id)} fill sizes="40px" alt={label} />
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
