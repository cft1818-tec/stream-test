import { StreamLink } from '../types';
import { getPlayerStyles } from './styles';
import {
  renderTabs,
  renderServerContents,
  resolveInitialUrl,
  escapeHtml
} from './components';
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

  // Default Tab Logic (Priority Based)
  let defaultTab = '';
  if (type === 'ani') {
    if (reanimeStreams.length > 0) {
      defaultTab = 'main-hd';
    } else if (aniEmbeds.some(e => e.server.includes('Vidstream'))) {
      defaultTab = 'vs-embed';
    } else if (aniEmbeds.some(e => e.server === 'H-PLAY')) {
      defaultTab = 'h-embed';
    } else if (aniEmbeds.some(e => e.server === 'KAI HD')) {
      defaultTab = 'kai-embed';
    } else {
      defaultTab = 'main-hd';
    }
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

  const initialUrl =
    resolveInitialUrl(type, defaultTab, numberedTooniboy, reanimeStreams, tmdbEmbeds, aniEmbeds) ||
    (streams[0] && streams[0].url) ||
    '';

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
    <iframe id="video-frame"${iframeSrcAttr} allowfullscreen allow="autoplay; fullscreen; encrypted-media; picture-in-picture" referrerpolicy="no-referrer-when-downgrade"></iframe>

    <div id="menu-backdrop" data-action="backdrop" aria-hidden="true"></div>
    <div id="glass-spinner" aria-hidden="true"></div>
    <div id="toast-notification" role="status" aria-live="polite"></div>

    <button type="button" id="float-btn" aria-label="Open server menu">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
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

      <!-- Server View -->
      <div class="menu-view active" id="view-server">
        <div class="tabs-container">
          ${renderTabs(type, defaultTab, numberedTooniboy, reanimeStreams, tmdbEmbeds, aniEmbeds)}
        </div>
        ${renderServerContents(type, defaultTab, numberedTooniboy, reanimeStreams, tmdbEmbeds, aniEmbeds)}
      </div>

      <!-- Settings View -->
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

        <p class="setting-hint">Tap and hold the floating button for 0.5s to drag and reposition it.</p>

        <div class="settings-actions">
          <button type="button" class="reset-btn has-ripple" data-action="reset-position">Reset Button Position</button>
          <button type="button" class="reset-btn has-ripple" data-action="reset-style">Reset Size &amp; Opacity</button>
        </div>
      </div>

    </div>
  </div>

  <script>${getPlayerScripts()}</script>
</body>
</html>`;
}
