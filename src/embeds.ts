import { StreamLink } from './types';

/**
 * BingeAPI (BTV+) — shared query string for both movie & tv.
 * Kept as constant so future server-list updates are one-line changes.
 */
const BTV_QUERY = 'color=ff0000&servers=95,96,81,80,87,94,84,88,86,85,91,93,82,92';

/**
 * Vidstream server count per track (sub / dub).
 * Change this one number to add/remove servers on BOTH tracks simultaneously.
 */
const VIDSTREAM_SERVERS = 4;

/**
 * Zixo (Zxcstream) — fixed list of dub languages.
 * Order is intentional (matches provider's advertised list) and is used directly
 * by the language picker UI. Adding/removing an entry here updates both the URL
 * builder and the picker in one place.
 */
const ZIXO_LANGUAGES: Array<{ code: string; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'French' },
  { code: 'hi', label: 'Hindi' },
  { code: 'id', label: 'Indonesian' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'ru', label: 'Russian' },
  { code: 'es', label: 'Spanish' },
  { code: 'tl', label: 'Tagalog' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'esla', label: 'Spanish (LA)' },
  { code: 'ptbr', label: 'Portuguese (BR)' },
];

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

    // 3. BTV+ (BingeAPI)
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

    // 6. RMplay (rozgarlelo.modiplay)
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

  // 8. HDPlay — conditional (only when IMDb ID is available)
  if (imdbId) {
    const hdplayUrl =
      type === 'tv'
        ? `https://hdplay4u.tv/series/${imdbId}/s-${season}/ep-${episode}?embed=1`
        : `https://hdplay4u.tv/watch/${imdbId}?embed=1`;
    streams.push({ server: 'HDPlay', url: hdplayUrl, source: 'embed' });
  }

  // 9. Vixo (renamed from old Vido — vidout.pages.dev URL unchanged)
  streams.push({
    server: 'Vixo',
    url: `https://vidout.pages.dev/embed/${path}`,
    source: 'embed',
  });

  // 10. Zixo (Zxcstream) — multi-language: one stream per dubLang value.
  //     UI groups server==='Zixo' into a single button + language picker,
  //     using langCode/langLabel from each entry.
  ZIXO_LANGUAGES.forEach((lang) => {
    streams.push({
      server: 'Zixo',
      url: `https://zxcstream.cc/player/${path}?dubLang=${lang.code}`,
      source: 'embed',
      langCode: lang.code,
      langLabel: lang.label,
    });
  });

  // 11. Vido (new — vidobox.us.cc)
  streams.push({
    server: 'Vido',
    url: `https://vidobox.us.cc/${path}`,
    source: 'embed',
  });

  // 12. Emdo (new — embedo.cc)
  streams.push({
    server: 'Emdo',
    url: `https://embedo.cc/embed/${path}`,
    source: 'embed',
  });

  return streams;
}

export function getAnimeEmbeds(
  anilistId: string,
  episode: string,
  malId?: string | null
): StreamLink[] {
  const embeds: StreamLink[] = [];

  // ── VS EMBED (Vidstream) — 4 servers × sub/dub ──
  const addVidstream = (track: 'sub' | 'dub') => {
    for (let i = 1; i <= VIDSTREAM_SERVERS; i++) {
      embeds.push({
        server: `Vidstream - ${i}`,
        url: `https://anixo.buzz/embed/ani/${anilistId}/${episode}?track=${track}&server=${i}`,
        source: 'embed',
        type: track,
        tabId: 'vs-embed',
      });
    }
  };

  addVidstream('sub');
  addVidstream('dub');

  // ── MULTI (h-embed) — Strm-play BEFORE H-PLAY ──
  // Strm-play: single URL, no sub/dub slot (built-in audio track switch in player)
  embeds.push({
    server: 'Strm-play',
    url: `https://strm.cx/stream/anilist/${anilistId}/${episode}/dub`,
    source: 'embed',
    tabId: 'h-embed',
  });

  // H-PLAY (Vidwave Hindi) — single URL, no sub/dub
  embeds.push({
    server: 'H-PLAY',
    url: `https://embed.vidwave.sbs/anime/hindi/${anilistId}/${episode}`,
    source: 'embed',
    tabId: 'h-embed',
  });

  // ── KAI EMBED (KAI HD) — sub + dub ──
  if (malId) {
    embeds.push({
      server: 'KAI HD',
      url: `https://embed.vidwave.sbs/kai/mal/${malId}/${episode}/sub`,
      source: 'embed',
      type: 'sub',
      tabId: 'kai-embed',
    });
    embeds.push({
      server: 'KAI HD',
      url: `https://embed.vidwave.sbs/kai/mal/${malId}/${episode}/dub`,
      source: 'embed',
      type: 'dub',
      tabId: 'kai-embed',
    });
  }

  return embeds;
}
