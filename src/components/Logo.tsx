import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange text-lg font-extrabold text-navy">
        B
      </span>
      <span className="text-xl font-bold">
        Bechedaw<span className="text-orange">.com</span>
      </span>
    </Link>
  );
}