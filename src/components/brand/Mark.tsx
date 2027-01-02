import Image from "next/image";
export function Mark() {
  return (
    <>
      <Image
        src="/brand/logo.svg"
        width={118}
        height={118}
        alt=""
        className="mark-light"
      />
      <Image
        src="/brand/logo-dark.svg"
        width={118}
        height={118}
        alt=""
        className="mark-dark"
      />
    </>
  );
}
