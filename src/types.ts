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
