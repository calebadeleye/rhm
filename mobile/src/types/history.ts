/** A single entry in the local "recently played" list. `sourceId` is the
 * Episode/SermonMessage id needed to look the item back up for exact
 * replay — absent for live-stream songs, which have no on-demand archive
 * to replay from (AzuraCast only exposes what's currently live). */
export interface RecentlyPlayedItem {
  id: string;
  type: 'live' | 'episode' | 'sermon';
  title: string;
  subtitle: string;
  artUrl: string | null;
  playedAt: number;
  sourceId?: string;
}
