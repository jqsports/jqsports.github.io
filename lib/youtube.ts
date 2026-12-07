// YouTube addresses built from a checked video id (spec 0001, value sourcing).

export const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function isYoutubeId(value: string): boolean {
  return YOUTUBE_ID_PATTERN.test(value);
}

function checked(id: string): string {
  if (!isYoutubeId(id)) throw new Error(`not a YouTube video id: "${id}"`);
  return id;
}

/** The privacy enhanced embed: no cookies until the reader presses play. */
export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${checked(id)}`;
}

/** The plain watch link shown under the embed, which works without JavaScript. */
export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${checked(id)}`;
}

/** The video thumbnail, used as a post's Open Graph image. */
export function youtubeThumbnailUrl(id: string): string {
  return `https://i.ytimg.com/vi/${checked(id)}/hqdefault.jpg`;
}
