import { useMemo } from "react";
import { useGetAllCategoriesQuery } from "../redux/queries/productApi";

/**
 * Map of category id → category name.
 *
 * Product listing endpoints return `category` as a bare ObjectId, so the UI
 * needs this to show a name instead of a hex string. RTK Query caches the
 * request, so the many components calling this share one fetch.
 */
export function useCategoryNames() {
  const { data } = useGetAllCategoriesQuery();

  return useMemo(() => {
    const map = {};
    (Array.isArray(data) ? data : []).forEach((c) => {
      if (c?._id) map[String(c._id)] = c.name;
    });
    return map;
  }, [data]);
}
