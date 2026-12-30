import Link from "next/link";
import Image from "next/image";

export function Logo({ back = false }: { back?: boolean } = {}) {
  return (
    <Link
      href="/"
      aria-label={back ? "Back to portfolio" : "rizin.si home"}
      title={back ? "Back to portfolio" : undefined}
      className="site-logo"
    >
      <Image
        src="/brand/logo.svg"
        width={32}
        height={32}
        alt=""
        className="mark-light"
      />
      <Image
        src="/brand/logo-dark.svg"
        width={32}
        height={32}
        alt=""
        className="mark-dark"
      />
      {back ? (
        <span>Back</span>
      ) : (
        <span>
          rizin<span className="muted">.si</span>
        </span>
      )}
    </Link>
  );
}
