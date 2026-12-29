import { StreamLink } from '../types';
import { getPlayerStyles } from './styles';
import {
  renderTabs,
  renderServerContents,
  renderZixoPicker,
  escapeHtml
} from './components';
import {
  combineAnimeStreams,
  getAnimeDefaultTab
} from './animeRegistry';
import { getPlayerScripts } from './scripts';

export function generatePlayerHTML(
  streams: StreamLink[],
  title: string,
  type: 'tv' | 'movie' | 'ani',
  id: string,
  season: string,
  episode: string
): string {

  const tooniboyStreams = streams.filter(s => s.source === 'tooniboy');
  const reanimeStreams = streams.filter(s => s.source === 'reanime');
  const tmdbEmbeds = streams.filter(s => s.source === 'embed' && type !== 'ani');
  const aniEmbeds = streams.filter(s => s.source === 'embed' && type === 'ani');

  // ── Default Tab Logic (Priority Based) ──
  // Anime: registry-driven via animeRegistry.ts (ANIME_TABS[].priority).
  //        Add/reorder/rename anime tabs there — this file stays untouched.
  // TMDB:  main if tooniboy streams exist, otherwise embeds.
  let defaultTab = '';
  if (type === 'ani') {
    const combined = combineAnimeStreams(reanimeStreams, aniEmbeds);
    defaultTab = getAnimeDefaultTab(combined);
  } else {
    if (tooniboyStreams.length > 0) {
      defaultTab = 'main';
    } else {
      defaultTab = 'embeds';
    }
  }

  // Numbering Duplicate Tooniboy Servers
  const serverCount: Record<string, number> = {};
  tooniboyStreams.forEach(s => { serverCount[s.server] = (serverCount[s.server] || 0) + 1; });
  const serverCurrentIndex: Record<string, number> = {};
  const numberedTooniboy = tooniboyStreams.map(s => {
    serverCurrentIndex[s.server] = (serverCurrentIndex[s.server] || 0) + 1;
    const num = serverCount[s.server] > 1 ? ` ${serverCurrentIndex[s.server]}` : '';
    return { ...s, displayName: `${s.server}${num}` };
  });

  // Purono achoron hubohu: initial iframe src = streams[0]?.url
  const initialUrl = (streams[0] && streams[0].url) ? streams[0].url : '';
  const iframeSrcAttr = initialUrl ? ` src="${escapeHtml(initialUrl)}"` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${escapeHtml(title || 'Stream')}</title>
  <style>${getPlayerStyles()}</style>
</head>
<body>
  <div id="player-wrapper">
    <iframe id="video-frame"${iframeSrcAttr} allowfullscreen allow="autoplay; fullscreen; encrypted-media; picture-in-picture"></iframe>

    <div id="menu-backdrop" data-action="backdrop" aria-hidden="true"></div>
    <div id="glass-spinner" aria-hidden="true"></div>
    <div id="toast-notification" role="status" aria-live="polite"></div>

    <button type="button" id="float-btn" aria-label="Open server menu">
      <span class="float-arrow float-prev" aria-label="Previous server">
        <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
      </span>
      <span class="float-dots-wrap">
        <span class="float-ring" aria-hidden="true"></span>
        <svg class="float-dots" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
      </span>
      <span class="float-label" id="float-label"></span>
      <span class="float-arrow float-next" aria-label="Next server">
        <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
      </span>
    </button>

    <div id="server-menu" role="dialog" aria-label="Player menu" aria-hidden="true">

      <div class="menu-top-nav">
        <div class="menu-nav-btns">
          <span class="nav-indicator" aria-hidden="true"></span>
          <button type="button" class="nav-btn has-ripple active" data-action="view" data-view="server" aria-pressed="true">Server</button>
          <button type="button" class="nav-btn has-ripple" data-action="view" data-view="settings" aria-pressed="false">Settings</button>
        </div>
        <button type="button" class="close-btn has-ripple" data-action="close" aria-label="Close menu">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="menu-view active" id="view-server">
        <div class="tabs-container">
          ${renderTabs(type, defaultTab, numberedTooniboy, reanimeStreams, tmdbEmbeds, aniEmbeds)}
        </div>
        ${renderServerContents(type, defaultTab, numberedTooniboy, reanimeStreams, tmdbEmbeds, aniEmbeds)}
      </div>

      <div class="menu-view settings-view" id="view-settings">
        <div class="setting-item">
          <label class="setting-label" for="size-slider">
            <span>Button Size</span>
            <span id="size-val" class="setting-value">50%</span>
          </label>
          <input type="range" class="setting-slider" id="size-slider" min="10" max="100" value="50">
        </div>

        <div class="setting-item">
          <label class="setting-label" for="opacity-slider">
            <span>Button Opacity</span>
            <span id="opacity-val" class="setting-value">50%</span>
          </label>
          <input type="range" class="setting-slider" id="opacity-slider" min="10" max="100" value="50">
        </div>

        <div class="toggle-list">
          <div class="toggle-row">
            <span class="toggle-title">Remember last server</span>
            <label class="toggle-switch">
              <input type="checkbox" id="toggle-remember" checked>
              <span class="toggle-slider" aria-hidden="true"></span>
            </label>
          </div>

          <div class="toggle-row">
            <span class="toggle-title">Keep menu open after switch</span>
            <label class="toggle-switch">
              <input type="checkbox" id="toggle-keep-open">
              <span class="toggle-slider" aria-hidden="true"></span>
            </label>
          </div>

          <div class="toggle-row">
            <span class="toggle-title">Auto-dim trigger</span>
            <label class="toggle-switch">
              <input type="checkbox" id="toggle-autodim" checked>
              <span class="toggle-slider" aria-hidden="true"></span>
            </label>
          </div>

          <div class="toggle-row">
            <span class="toggle-title">Quick switch arrows</span>
            <label class="toggle-switch">
              <input type="checkbox" id="toggle-quick-arrows" checked>
              <span class="toggle-slider" aria-hidden="true"></span>
            </label>
          </div>
        </div>

        <p class="setting-hint">Tap and hold the floating button for 0.5s to drag and reposition it.</p>

        <div class="settings-actions">
          <button type="button" class="reset-btn has-ripple" data-action="reset-position">Reset Button Position</button>
          <button type="button" class="reset-btn has-ripple" data-action="reset-style">Reset Size &amp; Opacity</button>
        </div>
      </div>

    </div>

    <div id="error-card" role="alert" aria-live="assertive">
      <div class="ec-inner">
        <div class="ec-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <circle cx="12" cy="16" r="0.7" fill="currentColor"></circle>
          </svg>
        </div>
        <div class="ec-title">Playback failed</div>
        <div class="ec-msg" id="error-card-msg">Couldn't load this server</div>
        <div class="ec-actions">
          <button type="button" class="ec-btn ec-btn-primary has-ripple" data-action="error-retry">Retry</button>
          <button type="button" class="ec-btn has-ripple" id="error-lang-btn" data-action="error-change-lang" hidden>Change Language</button>
          <button type="button" class="ec-btn has-ripple" data-action="error-next-server">Next Server</button>
        </div>
      </div>
    </div>

    ${renderZixoPicker(type, tmdbEmbeds)}
  </div>

  <script>${getPlayerScripts()}</script>
</body>
</html>`;
}
