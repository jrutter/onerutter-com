import type { MetadataRoute } from "next";
import { readNotesForBuildCheck } from "@/lib/notes";
import { siteUrl, travelSectionPublic } from "@/lib/site";
import { getPublishedTrips, tripHasPage } from "@/lib/trips";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Still read every note so bad frontmatter fails the build. Nothing from it is published.
  void readNotesForBuildCheck();

  const staticPaths = ["", "/story", "/lab", "/hello"];
  if (travelSectionPublic) staticPaths.push("/travel");

  const staticRoutes = staticPaths.map((path) => ({
    url: `${siteUrl}${path || "/"}`,
  }));

  // Still read every trip so a bad frontmatter or a GPS photograph fails the build.
  const publishedTrips = await getPublishedTrips();
  const trips = travelSectionPublic
    ? publishedTrips
        .filter((trip) => tripHasPage(trip))
        .map((trip) => {
          const lastModified = [trip.endDate, trip.startDate].find((value) => value && value.length === 10);
          return {
            url: `${siteUrl}/travel/${trip.slug}`,
            ...(lastModified ? { lastModified } : {}),
          };
        })
        : [];

  return [...staticRoutes, ...trips];
}
