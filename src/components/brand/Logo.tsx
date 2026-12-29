import Link from "next/link";
import Image from "next/image";

export function Logo() {
  return <Link href="/" aria-label="rizin.si home" className="site-logo">
    <Image src="/brand/logo.svg" width={32} height={32} alt="" className="mark-light" />
    <Image src="/brand/logo-dark.svg" width={32} height={32} alt="" className="mark-dark" />
    <span>rizin<span className="muted">.si</span></span>
  </Link>;
}
