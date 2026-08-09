export default function Spinner({ className = "" }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-current
        border-t-transparent opacity-60 ${className}`}
    />
  );
}

/** Full-height loader used as the Suspense fallback between routes. */
export function PageLoader() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper">
      <Spinner className="h-6 w-6 text-ink" />
    </div>
  );
}
