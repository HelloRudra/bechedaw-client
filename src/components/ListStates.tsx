// Loading skeleton, error box and empty state in one place
export default function ListStates({
  loading,
  error,
  empty,
  title = "Nothing to show",
  text,
}: {
  loading: boolean;
  error?: string;
  empty: boolean;
  title?: string;
  text?: string;
}) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-teal/30" />
        ))}
      </div>
    );
  }
  if (error) {
    return <p className="rounded-xl border border-pink p-6 font-semibold text-pink">Could not load data: {error}</p>;
  }
  if (empty) {
    return (
      <div className="rounded-2xl border border-teal p-10 text-center">
        <h2 className="text-xl font-bold text-navy">{title}</h2>
        {text && <p className="mt-2 text-charcoal">{text}</p>}
      </div>
    );
  }
  return null;
}
