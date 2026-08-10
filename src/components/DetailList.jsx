/**
 * Read-only label/value grid — the resting state of anything the customer can
 * edit (their details, their address). Pairs with `EditButton`.
 *
 * `rows` is an array of [label, value]. Empty values render as an em dash
 * rather than collapsing, so a half-filled record still reads as a record.
 */
export default function DetailList({ rows = [], className = "" }) {
  return (
    <dl className={`grid gap-px overflow-hidden rounded-card bg-ink-line sm:grid-cols-2 ${className}`}>
      {rows.map(([label, value]) => (
        <div key={label} className="bg-paper px-5 py-4">
          <dt className="font-mono text-micro uppercase text-ink-faint">{label}</dt>
          <dd className="mt-1.5 truncate text-sm">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
