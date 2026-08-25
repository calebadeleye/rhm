import { env } from '../config/env';

export interface FavoritePayload {
  trackTitle: string;
  artist: string;
  website: string;
}

export class FavoriteSubmitError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'FavoriteSubmitError';
  }
}

/** Fire-and-forget: callers should not await/block UI on this — the heart
 * icon toggles instantly from local state regardless of network status.
 * No device/user identifier is ever sent, per the app's Privacy Policy. */
export async function submitFavorite(payload: FavoritePayload): Promise<void> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${env.apiBaseUrl}/favorites`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { message?: string } | null;
      throw new FavoriteSubmitError(body?.message ?? 'Unable to submit favorite.');
    }
  } catch (error) {
    if (error instanceof FavoriteSubmitError) throw error;
    throw new FavoriteSubmitError('Unable to submit favorite.', error);
  } finally {
    clearTimeout(timeout);
  }
}
