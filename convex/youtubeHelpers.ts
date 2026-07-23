/**
 * Plain helper functions (not Convex functions themselves) used by
 * convex/modules.ts to talk to the YouTube Data API v3.
 */

/** Extracts an 11-character YouTube video ID from common URL formats. */
export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const match = url.match(re);
    if (match) return match[1];
  }
  return null;
}

/** ISO 8601 duration (e.g. "PT5M32S") -> total seconds. */
function parseIsoDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || "0", 10);
  const minutes = parseInt(match[2] || "0", 10);
  const seconds = parseInt(match[3] || "0", 10);
  return hours * 3600 + minutes * 60 + seconds;
}

export interface YoutubeMetadata {
  title: string;
  thumbnailUrl: string;
  duration: number;
}

/** Calls YouTube Data API v3 `videos.list` to fetch title/thumbnail/duration. */
export async function fetchYoutubeMetadata(videoId: string): Promise<YoutubeMetadata> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error(
      "YOUTUBE_API_KEY is not set. Run `npx convex env set YOUTUBE_API_KEY <key>`."
    );
  }

  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${videoId}&key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`YouTube API request failed: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const item = data.items?.[0];
  if (!item) {
    throw new Error("No video found for that YouTube URL. Check the link and try again.");
  }

  return {
    title: item.snippet.title,
    thumbnailUrl:
      item.snippet.thumbnails?.high?.url ||
      item.snippet.thumbnails?.default?.url ||
      "",
    duration: parseIsoDuration(item.contentDetails.duration),
  };
}
