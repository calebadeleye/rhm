import type { BroadcastSlot, Programme, WeekdayCode } from "@/types/content";

/**
 * Editable programme catalogue. This is the source of truth for the public
 * broadcast schedule — it is intentionally decoupled from AzuraCast, since
 * playlist/song-history data does not represent the programme grid.
 * Replace this file with a database-backed loader when the admin backend
 * ships; consuming components only depend on the exported shape.
 */
const ALL_DAYS: WeekdayCode[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const MON_TO_SAT: WeekdayCode[] = ["mon", "tue", "wed", "thu", "fri", "sat"];

/** One slot per listed day. Times are 24h "HH:mm" in station time (Lagos);
 * "00:00" as an end time means midnight. */
function slots(days: WeekdayCode[], ...ranges: [string, string][]): BroadcastSlot[] {
  return days.flatMap((day) => ranges.map(([startTime, endTime]) => ({ day, startTime, endTime })));
}

/**
 * Programme catalogue. Mirrors the playlists scheduled on AzuraCast (the live
 * schedule page reads those directly); keep the two in step when the grid
 * changes. Each main programme airs once for Nigeria and again about six hours
 * later for listeners in North America.
 */
export const programmes: Programme[] = [
  {
    id: "morning-devotion",
    slug: "morning-devotion",
    title: "Morning Devotional",
    shortDescription: "A short daily devotional to anchor your day in Scripture and prayer.",
    description:
      "Morning Devotional opens the broadcast day with the Daybreak devotional series: a reading, a moment of reflection and prayer. It airs at dawn in Nigeria and again at 6 AM Eastern for listeners in the United States and Canada.",
    presenterId: "",
    category: "prayer",
    coverImageUrl: "",
    schedule: slots(ALL_DAYS, ["05:00", "06:00"], ["12:00", "13:00"]),
  },
  {
    id: "worship-and-reflection",
    slug: "worship-and-reflection",
    title: "Worship and Reflection",
    shortDescription: "Short, practical messages of hope and trust in God.",
    description:
      "Worship and Reflection carries 25-minute radio messages from Triad Church of Faith on trusting God through difficult seasons. It follows Morning Devotional in Nigeria and repeats at 7 AM Eastern.",
    presenterId: "",
    category: "teaching",
    coverImageUrl: "",
    schedule: slots(ALL_DAYS, ["06:00", "07:00"], ["13:00", "14:00"]),
  },
  {
    id: "morning-praise",
    slug: "morning-praise",
    title: "Morning Praise",
    shortDescription: "Uplifting hymns and gospel classics to start your day.",
    description:
      "Morning Praise sets the tone for the day with hymns, gospel classics and uplifting worship music, helping listeners start their morning grounded in faith and hope.",
    presenterId: "caleb-adeleye",
    category: "worship",
    coverImageUrl: "/images/presenters/caleb_adeleye.png",
    schedule: [...slots(MON_TO_SAT, ["07:00", "12:00"]), ...slots(["sun"], ["07:00", "10:00"])],
  },
  {
    id: "afternoon-gospel-mix",
    slug: "afternoon-gospel-mix",
    title: "Afternoon Gospel Mix",
    shortDescription: "Hymns, southern gospel and worship through the afternoon.",
    description:
      "Afternoon Gospel Mix brings together classic hymns, southern gospel and contemporary worship. It plays through the Nigerian afternoon, which is morning across North America.",
    presenterId: "worship-team",
    category: "worship",
    coverImageUrl: "",
    schedule: [
      ...slots(["mon", "tue", "wed", "thu", "fri"], ["14:00", "18:00"]),
      ...slots(["sat"], ["14:00", "15:00"], ["16:00", "18:00"]),
      ...slots(["sun"], ["15:00", "16:00"]),
    ],
  },
  {
    id: "gospel-radio-favorites",
    slug: "gospel-radio-favorites",
    title: "Gospel Radio Favorites",
    shortDescription: "Country and southern gospel favourites, every weekend.",
    description:
      "Gospel Radio Favorites brings two hour-long programmes of country and southern gospel music each week, aired in partnership with Gospel Radio Favorites (gospelradiofavorites.com). Listen on Saturdays at 3 PM Lagos time (9 AM Eastern) and Sundays at 2 PM Lagos time (8 AM Eastern).",
    presenterId: "",
    category: "worship",
    coverImageUrl: "",
    schedule: [...slots(["sat"], ["15:00", "16:00"]), ...slots(["sun"], ["14:00", "15:00"])],
  },
  {
    id: "faith-hour",
    slug: "faith-hour",
    title: "Faith Hour",
    shortDescription: "Teaching on faith, healing and the Word of God.",
    description:
      "Faith Hour features teaching on faith, divine healing and living by the Word, including messages from Kenneth E. Hagin. It airs in the Nigerian evening and again at 4 PM Eastern.",
    presenterId: "",
    category: "teaching",
    coverImageUrl: "",
    schedule: slots(ALL_DAYS, ["18:00", "20:00"], ["22:00", "00:00"]),
  },
  {
    id: "evening-word-and-worship",
    slug: "evening-word-and-worship",
    title: "Evening Word and Worship",
    shortDescription: "Messages from Bro. H. A. Adeleye, every evening.",
    description:
      "Evening Word and Worship carries messages from Bro. H. A. Adeleye on repentance, salvation and the presence of God. It airs at prime time in Nigeria and again at 6 PM Eastern for North American evenings.",
    presenterId: "bro-h-a-adeleye",
    category: "teaching",
    coverImageUrl: "",
    schedule: slots(ALL_DAYS, ["20:00", "22:00"], ["00:00", "02:00"]),
  },
  {
    id: "sunday-service",
    slug: "sunday-service",
    title: "Sunday Service",
    shortDescription: "Sunday sermons at 10 AM in Lagos and 10 AM Eastern.",
    description:
      "Sunday Service brings a full sermon to your Sunday morning, wherever you are: at 10 AM in Lagos for listeners in Nigeria, and again at 10 AM Eastern for listeners in the United States and Canada.",
    presenterId: "",
    category: "teaching",
    coverImageUrl: "",
    schedule: slots(["sun"], ["10:00", "12:00"], ["16:00", "18:00"]),
  },
  {
    id: "overnight-worship",
    slug: "overnight-worship",
    title: "Night Worship",
    shortDescription: "Classic hymns and organ music through the night.",
    description:
      "Night Worship plays classic hymns and organ music through the Nigerian night, which is evening across North America: a peaceful soundtrack for prayer, rest or the night shift.",
    presenterId: "worship-team",
    category: "overnight",
    coverImageUrl: "",
    schedule: slots(ALL_DAYS, ["02:00", "05:00"]),
  },
];

/** Programmes retired in December 2026, sent to their nearest
 * replacement so old links and search results still land somewhere useful. */
export const LEGACY_PROGRAMME_REDIRECTS: Record<string, string> = {
  "redemption-word": "/programmes/evening-word-and-worship",
  "worship-flow": "/programmes/afternoon-gospel-mix",
  "sermons-and-messages": "/programmes/sunday-service",
  "real-talk-live": "/programmes",
  "victory-in-prayer": "/programmes",
  testimonies: "/testimonies",
  "bible-study": "/programmes",
};

export function getProgrammeBySlug(slug: string): Programme | undefined {
  return programmes.find((programme) => programme.slug === slug);
}
