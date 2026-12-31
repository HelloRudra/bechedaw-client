export default function FilterChips({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.label}
          onClick={() => onChange(o.value)}
          className={`rounded-full border px-4 py-1 text-sm font-semibold transition ${
            value === o.value ? "border-navy bg-navy text-cream" : "border-navy text-navy hover:bg-navy hover:text-cream"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
