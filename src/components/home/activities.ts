import { ACTIVITY_KEYS, ACTIVITY_LINKS, type ActivityContent, type ActivityKey, type HomeContent } from "@/lib/home-content";

/** One of the company's four lines of business, with its texts from the admin. */
export type Activity = ActivityContent & { key: ActivityKey; href: string };

export function buildActivities(content: HomeContent): Activity[] {
  return ACTIVITY_KEYS.map((key) => ({ key, href: ACTIVITY_LINKS[key], ...content.activities[key] }));
}
