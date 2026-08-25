import type { Presenter } from '../types/content';

/** Mirrors the web app's src/data/presenters.ts. Used to resolve a
 * SermonMessage's speakerId to a display name in the Herald of Holiness
 * screens (a separate concern from data/presenterPhotos.ts, which maps
 * *live schedule* daypart short-names to on-air photos). */
export const presenters: Presenter[] = [
  {
    id: 'caleb-adeleye',
    name: 'Caleb Adeleye',
    bio: "Host of Morning Praise, opening each broadcast day with uplifting worship and an encouraging word to start listeners' mornings on the right note.",
    photoUrl: '/images/presenters/caleb_adeleye.png',
  },
  {
    id: 'bro-h-a-adeleye',
    name: 'Bro. H. A. Adeleye',
    bio: 'Author of the Herald of Holiness newsletter, published by My Redeemer Liveth Ministries.',
    photoUrl: null,
  },
  {
    id: 'jonathan-hayes',
    name: 'Jonathan Hayes',
    bio: "Host of Real Talk Live and worship leader. Jonathan brings honest conversation about faith, culture and life to Redemption Radio's Tuesday night slot.",
    photoUrl: null,
  },
  {
    id: 'sarah-collins',
    name: 'Sarah Collins',
    bio: "Sarah shepherds our midweek testimony programme, gathering stories of God's faithfulness from listeners across the world.",
    photoUrl: null,
  },
  {
    id: 'prayer-team',
    name: 'Redemption Prayer Team',
    bio: 'A rotating team of intercessors who lead Victory in Prayer and stand with listeners in prayer every Saturday morning.',
    photoUrl: null,
  },
  {
    id: 'worship-team',
    name: 'Redemption Worship Team',
    bio: "Curators of Redemption Radio's continuous worship rotation, playing music that points listeners to Jesus around the clock.",
    photoUrl: null,
  },
];

export function getPresenterById(id: string): Presenter | undefined {
  return presenters.find((presenter) => presenter.id === id);
}
