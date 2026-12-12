import { cities } from "../data/cities";
import { serviceList } from "../data/services";

export function legacyRedirects() {
  return cities.flatMap((c) => [
    { source: `/${c.legacy.hub}`, destination: `/cities/${c.slug}`, permanent: true },
    ...serviceList.flatMap((s) => {
      const old = c.legacy[s.slug];
      return old ? [{ source: `/${old}`, destination: `/cities/${c.slug}/${s.slug}`, permanent: true }] : [];
    }),
  ]);
}
