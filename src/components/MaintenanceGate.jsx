import { useGetStoreStatusQuery } from "../redux/queries/maintenanceApi";
import { BRAND } from "../data/site";
import { PageLoader } from "./Spinner";

function Maintenance() {
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-6 text-paper">
      <div className="max-w-xl text-center">
        <p className="eyebrow text-paper/40">{BRAND.name}</p>
        <h1 className="mt-8 font-serif text-[clamp(2.5rem,7vw,5rem)] font-normal leading-[1.02]">
          We are restocking the shelves.
        </h1>
        <p className="mx-auto mt-6 max-w-md text-pretty text-paper/60">
          The shop is closed for a short while. Leave us your email and we will tell you the
          moment it opens again.
        </p>
        <a href={`mailto:${BRAND.email}`} className="btn btn-light mt-10">
          <span>{BRAND.email}</span>
        </a>
      </div>
    </main>
  );
}

/**
 * Sits in front of every route. Kept deliberately cheap — it blocks the first
 * paint, so it waits on one small request and nothing else.
 */
export default function MaintenanceGate({ children }) {
  const { data: storeStatus, isLoading, isError } = useGetStoreStatusQuery();

  if (isLoading) return <PageLoader />;

  // If the check itself fails, keep the shop open rather than locking every
  // customer out of a site that works.
  if (isError) return children;

  if (storeStatus?.[0]?.status === "maintenance") return <Maintenance />;

  return children;
}
