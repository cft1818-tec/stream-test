export interface Env {
  // Keys are managed in config.ts for now
}

export interface TMDBResponse {
  id: number;
  name?: string;
  title?: string;
}

export interface TooniboySearchResponse {
  count: number;
  data: Array<{
    title: string;
    type: string;
    url: string;
  }>;
}

export interface StreamLink {
  server: string;
  url: string;
  source: 'tooniboy' | 'reanime' | 'embed';
  type?: 'sub' | 'dub';

  /**
   * Zixo (Zxcstream) — dub language code (en, hi, ta, esla, ptbr, ...).
   * Optional; only set on Zixo streams. UI uses this + langLabel to build
   * the language picker and to identify the currently-active Zixo variant.
   */
  langCode?: string;

  /**
   * Zixo (Zxcstream) — human-readable language name shown in the picker.
   * e.g. 'Hindi', 'English', 'Spanish (LA)', 'Portuguese (BR)'.
   */
  langLabel?: string;

  /**
   * Anime route — explicit tab assignment.
   * Used by embeds.ts (anime) so a provider automatically lands under the
   * correct tab in animeRegistry.ts without match-function heuristics.
   *
   * Internal tab IDs (MUST stay stable — stored in localStorage for
   * "remember last server" and referenced in the DOM):
   *   - 'main-hd'   → MAIN HD (reanime — no tabId; matched via fallback)
   *   - 'vs-embed'  → VS EMBED (Vidstream)
   *   - 'h-embed'   → MULTI (H-PLAY, Strm-play)  ← label changed, ID unchanged
   *   - 'kai-embed' → KAI EMBED (KAI HD)
   *
   * For TMDB providers leave unset; they render under EMBEDS automatically.
   */
  tabId?: string;
}

export interface ReanimeServer {
  $id: string;
  serverName: string;
  dataLink: string;
  dataType: 'sub' | 'dub';
  softsub: boolean;
  hardsub: boolean;
}

export interface ReanimeResponse {
  success: boolean;
  servers: ReanimeServer[];
}
