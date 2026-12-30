import RoleGuard from "@/components/RoleGuard";

export default function Dashboard() {
  return (
    <RoleGuard allow={["seller"]}>
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-3xl font-bold text-navy">seller dashboard</h1>
        <p className="mt-2 text-charcoal">Coming soon.</p>
      </main>
    </RoleGuard>
  );
}
