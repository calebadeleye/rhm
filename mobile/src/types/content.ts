/** Mirrors relevant parts of the web app's src/types/content.ts — kept as
 * a mobile-side copy following the same pattern as data/prayerCategories.ts
 * and data/daypartCategories.ts, since this is static editorial content
 * rather than something that needs live server sync. */

export interface Presenter {
  id: string;
  name: string;
  bio: string;
  photoUrl: string | null;
}

export type MessageCategory =
  | 'sermon'
  | 'teaching'
  | 'testimony'
  | 'worship-devotional'
  | 'herald-of-holiness';

export interface SermonMessage {
  id: string;
  slug: string;
  title: string;
  description: string;
  speakerId: string;
  category: MessageCategory;
  publishedAt: string; // ISO date
  durationSeconds: number;
  thumbnailUrl: string;
  audioUrl: string | null;
  /** Full body text for written pieces (e.g. Herald of Holiness), rendered in place of an audio player. */
  content?: string;
}

export interface MinistryPillar {
  title: string;
  description: string;
}

export interface MinistryInfo {
  name: string;
  radioName: string;
  aboutShort: string;
  aboutLong: string;
  pillars: MinistryPillar[];
  address: string;
}
