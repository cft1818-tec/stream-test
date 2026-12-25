import { StreamLink } from './types';

/**
 * BingeAPI (BTV+) — shared query string for both movie & tv.
 * Kept as constant so future server-list updates are one-line changes.
 */
const BTV_QUERY = 'color=ff0000&servers=95,96,81,80,87,94,84,88,86,85,91,93,82,92';

export function getTmdbEmbeds(
  tmdbId: string,
  type: 'tv' | 'movie',
  season: string,
  episode: string,
  imdbId?: string | null
): StreamLink[] {
  // Shared path for providers that use: /movie/{tmdb} or /tv/{tmdb}/{s}/{e}
  const path = type === 'tv' ? `tv/${tmdbId}/${season}/${episode}` : `movie/${tmdbId}`;

  // ── Screen+ (Screenscape) uses query-string style, not path style ──
  const screenPlusUrl =
    type === 'tv'
      ? `https://web.screenscape.fun/embed?tmdb=${tmdbId}&type=tv&s=${season}&e=${episode}`
      : `https://web.screenscape.fun/embed?tmdb=${tmdbId}&type=movie`;

  // ── RMplay (rozgarlelo.modiplay) — id/season/episode as query params ──
  const rmplayUrl =
    type === 'tv'
      ? `https://rozgarlelo.modiplay.xyz/embed/tmdb/tv?id=${tmdbId}&s=${season}&e=${episode}`
      : `https://rozgarlelo.modiplay.xyz/embed/tmdb/movie?id=${tmdbId}`;

  const streams: StreamLink[] = [
    // 1. Vid+ (Vidwave)
    {
      server: 'Vid+',
      url: `https://embed.vidwave.sbs/${path}`,
      source: 'embed',
    },

    // 2. Screen+ (Screenscape)
    {
      server: 'Screen+',
      url: screenPlusUrl,
      source: 'embed',
    },

    // 3. BTV+ (BingeAPI) — new
    {
      server: 'BTV+',
      url: `https://bingeapi.st/embed/${path}?${BTV_QUERY}`,
      source: 'embed',
    },

    // 4. Nxsha+ (replaces Embedwave)
    {
      server: 'Nxsha+',
      url: `https://web.nxsha.app/embed/${path}`,
      source: 'embed',
    },

    // 5. 1Play (was 1Embed)
    {
      server: '1Play',
      url: `https://1embed.lol/${path}`,
      source: 'embed',
    },

    // 6. RMplay (rozgarlelo.modiplay) — new
    {
      server: 'RMplay',
      url: rmplayUrl,
      source: 'embed',
    },

    // 7. EMplay (was Embedmaster)
    {
      server: 'EMplay',
      url: `https://embedmaster.link/${path}`,
      source: 'embed',
    },
  ];

  // 8. HDPlay — unchanged, only when IMDb ID is available
  if (imdbId) {
    const hdplayUrl =
      type === 'tv'
        ? `https://hdplay4u.tv/series/${imdbId}/s-${season}/ep-${episode}?embed=1`
        : `https://hdplay4u.tv/watch/${imdbId}?embed=1`;
    streams.push({ server: 'HDPlay', url: hdplayUrl, source: 'embed' });
  }

  return streams;
}

export function getAnimeEmbeds(
  anilistId: string,
  episode: string,
  malId?: string | null
): StreamLink[] {
  const embeds: StreamLink[] = [];

  // VS EMBED (Vidstream) আগে রাখা হলো
  for (let i = 1; i <= 3; i++) {
    embeds.push({
      server: `Vidstream - ${i}`,
      url: `https://anixo.buzz/embed/ani/${anilistId}/${episode}?track=sub&server=${i}`,
      source: 'embed',
      type: 'sub',
    });
  }
  for (let i = 1; i <= 3; i++) {
    embeds.push({
      server: `Vidstream - ${i}`,
      url: `https://anixo.buzz/embed/ani/${anilistId}/${episode}?track=dub&server=${i}`,
      source: 'embed',
      type: 'dub',
    });
  }

  // H-PLAY (Vidwave Hindi)
  embeds.push({
    server: 'H-PLAY',
    url: `https://embed.vidwave.sbs/anime/hindi/${anilistId}/${episode}`,
    source: 'embed',
  });

  // KAI HD
  if (malId) {
    embeds.push({
      server: 'KAI HD',
      url: `https://embed.vidwave.sbs/kai/mal/${malId}/${episode}/sub`,
      source: 'embed',
      type: 'sub',
    });
    embeds.push({
      server: 'KAI HD',
      url: `https://embed.vidwave.sbs/kai/mal/${malId}/${episode}/dub`,
      source: 'embed',
      type: 'dub',
    });
  }

  return embeds;
}
