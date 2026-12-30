import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-7xl font-extrabold text-pink">404</p>
      <h1 className="text-3xl font-bold text-navy">Page not found</h1>
      <p className="max-w-md text-charcoal">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link href="/" className="btn-primary">Back to home</Link>
    </main>
  );
}