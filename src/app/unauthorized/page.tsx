import Link from "next/link";

export default function Unauthorized() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-7xl font-extrabold text-pink">403</p>
      <h1 className="text-3xl font-bold text-navy">Access denied</h1>
      <p className="max-w-md text-charcoal">
        You do not have permission to view this page. If you think this is a mistake, try logging in with a different account.
      </p>
      <div className="flex gap-3">
        <Link href="/" className="btn-primary">Back to home</Link>
        <Link href="/login" className="btn-outline">Login</Link>
      </div>
    </main>
  );
}