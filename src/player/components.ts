import { StreamLink } from '../types';

export function escapeHtml(input: string): string {
  return String(input == null ? '' : input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function firstUrl(arr: any[]): string {
  if (!arr || !arr.length || !arr[0]) return '';
  return arr[0].url || '';
}

export function resolveInitialUrl(
  type: string,
  defaultTab: string,
  tooniboy: any[],
  reanime: any[],
  tmdbEmbeds: any[],
  aniEmbeds: any[]
): string {
  if (type === 'ani') {
    const subReanime = reanime.filter(s => s.type === 'sub');
    const dubReanime = reanime.filter(s => s.type === 'dub');
    const vsSub = aniEmbeds.filter(e => e.server.includes('Vidstream') && e.type === 'sub');
    const vsDub = aniEmbeds.filter(e => e.server.includes('Vidstream') && e.type === 'dub');
    const hPlay = aniEmbeds.filter(e => e.server === 'H-PLAY');
    const kaiSub = aniEmbeds.filter(e => e.server === 'KAI HD' && e.type === 'sub');
    const kaiDub = aniEmbeds.filter(e => e.server === 'KAI HD' && e.type === 'dub');

    if (defaultTab === 'main-hd') return firstUrl(subReanime) || firstUrl(dubReanime);
    if (defaultTab === 'vs-embed') return firstUrl(vsSub) || firstUrl(vsDub);
    if (defaultTab === 'h-embed') return firstUrl(hPlay);
    if (defaultTab === 'kai-embed') return firstUrl(kaiSub) || firstUrl(kaiDub);
    return '';
  }

  if (defaultTab === 'main') return firstUrl(tooniboy);
  if (defaultTab === 'embeds') return firstUrl(tmdbEmbeds);
  return '';
}

export function renderServerBtn(s: StreamLink, isActive: boolean): string {
  let name = s.server;
  if (s.source === 'tooniboy' && (s as any).displayName) name = (s as any).displayName;
  if (s.source === 'reanime') name = s.server.replace('HD-', 'HD ');

  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(s.url);

  return `
    <button type="button" class="srv-btn has-ripple ${isActive ? 'active' : ''}" data-action="server" data-url="${safeUrl}" data-name="${safeName}">
      <span class="srv-name">${safeName}</span>
      <span class="green-dot" aria-hidden="true"></span>
    </button>`;
}

export function renderTabs(
  type: string,
  defaultTab: string,
  tooniboy: any[],
  reanime: any[],
  tmdbEmbeds: any[],
  aniEmbeds: any[]
) {
  if (type === 'ani') {
    const hasReanime = reanime.length > 0;
    const hasVs = aniEmbeds.some(e => e.server.includes('Vidstream'));
    const hasH = aniEmbeds.some(e => e.server === 'H-PLAY');
    const hasKai = aniEmbeds.some(e => e.server === 'KAI HD');

    return `
      <button type="button" class="tab-btn has-ripple ${defaultTab === 'main-hd' ? 'active' : (hasReanime ? '' : 'dead')}" data-action="tab" data-tab="main-hd"><span class="tab-text">MAIN HD</span></button>
      <button type="button" class="tab-btn has-ripple ${defaultTab === 'vs-embed' ? 'active' : (hasVs ? '' : 'dead')}" data-action="tab" data-tab="vs-embed"><span class="tab-text">VS EMBED</span></button>
      <button type="button" class="tab-btn has-ripple ${defaultTab === 'h-embed' ? 'active' : (hasH ? '' : 'dead')}" data-action="tab" data-tab="h-embed"><span class="tab-text">H EMBED</span></button>
      <button type="button" class="tab-btn has-ripple ${defaultTab === 'kai-embed' ? 'active' : (hasKai ? '' : 'dead')}" data-action="tab" data-tab="kai-embed"><span class="tab-text">KAI EMBED</span></button>
    `;
  } else {
    const hasMain = tooniboy.length > 0;
    const hasEmbeds = tmdbEmbeds.length > 0;
    return `
      <button type="button" class="tab-btn has-ripple ${defaultTab === 'main' ? 'active' : (hasMain ? '' : 'dead')}" data-action="tab" data-tab="main"><span class="tab-text">MAIN</span></button>
      <button type="button" class="tab-btn has-ripple ${defaultTab === 'embeds' ? 'active' : (hasEmbeds ? '' : 'dead')}" data-action="tab" data-tab="embeds"><span class="tab-text">EMBEDS</span></button>
    `;
  }
}

export function renderServerContents(
  type: string,
  defaultTab: string,
  tooniboy: any[],
  reanime: any[],
  tmdbEmbeds: any[],
  aniEmbeds: any[]
) {
  const activeUrl = resolveInitialUrl(type, defaultTab, tooniboy, reanime, tmdbEmbeds, aniEmbeds);

  const makePlainList = (tabActive: boolean, streams: any[]): string => {
    if (!streams.length) return '';
    let targetUrl: string | null = null;
    if (tabActive) {
      targetUrl = streams.some(s => s.url === activeUrl) ? activeUrl : streams[0].url;
    }
    let activeMarked = false;
    const buttons = streams.map(s => {
      let isActive = false;
      if (tabActive && !activeMarked && targetUrl && s.url === targetUrl) {
        isActive = true;
        activeMarked = true;
      }
      return renderServerBtn(s, isActive);
    }).join('');
    return `<div class="btn-grid">${buttons}</div>`;
  };

  const makeGroups = (tabActive: boolean, groups: { label: string; streams: any[] }[]): string => {
    const all = groups.reduce((acc, g) => acc.concat(g.streams), [] as any[]);
    if (!all.length) return '';
    let targetUrl: string | null = null;
    if (tabActive) {
      targetUrl = all.some(s => s.url === activeUrl) ? activeUrl : all[0].url;
    }
    let activeMarked = false;
    return groups.map(g => {
      if (!g.streams.length) return '';
      const buttons = g.streams.map(s => {
        let isActive = false;
        if (tabActive && !activeMarked && targetUrl && s.url === targetUrl) {
          isActive = true;
          activeMarked = true;
        }
        return renderServerBtn(s, isActive);
      }).join('');
      return `<div class="group"><span class="group-label">${escapeHtml(g.label)}</span><div class="btn-grid">${buttons}</div></div>`;
    }).join('');
  };

  if (type === 'ani') {
    const subReanime = reanime.filter(s => s.type === 'sub');
    const dubReanime = reanime.filter(s => s.type === 'dub');

    const vsSub = aniEmbeds.filter(e => e.server.includes('Vidstream') && e.type === 'sub');
    const vsDub = aniEmbeds.filter(e => e.server.includes('Vidstream') && e.type === 'dub');
    const hPlay = aniEmbeds.filter(e => e.server === 'H-PLAY');

    const kaiSub = aniEmbeds.filter(e => e.server === 'KAI HD' && e.type === 'sub');
    const kaiDub = aniEmbeds.filter(e => e.server === 'KAI HD' && e.type === 'dub');

    const mainContent = reanime.length > 0
      ? makeGroups(defaultTab === 'main-hd', [
          { label: 'SUB', streams: subReanime },
          { label: 'DUB', streams: dubReanime }
        ])
      : "<div class='empty-msg'>[MAIN HD] doesn't have this stream</div>";

    const vsContent = (vsSub.length || vsDub.length)
      ? makeGroups(defaultTab === 'vs-embed', [
          { label: 'SUB', streams: vsSub },
          { label: 'DUB', streams: vsDub }
        ])
      : '<div class="empty-msg">No streams found</div>';

    const hContent = hPlay.length
      ? makePlainList(defaultTab === 'h-embed', hPlay)
      : '<div class="empty-msg">No streams found</div>';

    const kaiContent = (kaiSub.length || kaiDub.length)
      ? makeGroups(defaultTab === 'kai-embed', [
          { label: 'SUB', streams: kaiSub },
          { label: 'DUB', streams: kaiDub }
        ])
      : '<div class="empty-msg">No streams found</div>';

    return `
      <div class="server-content ${defaultTab === 'main-hd' ? 'active' : ''}" id="tab-main-hd">
        ${mainContent}
      </div>

      <div class="server-content ${defaultTab === 'vs-embed' ? 'active' : ''}" id="tab-vs-embed">
        ${vsContent}
      </div>

      <div class="server-content ${defaultTab === 'h-embed' ? 'active' : ''}" id="tab-h-embed">
        ${hContent}
      </div>

      <div class="server-content ${defaultTab === 'kai-embed' ? 'active' : ''}" id="tab-kai-embed">
        ${kaiContent}
      </div>
    `;
  } else {
    const mainContent = tooniboy.length > 0
      ? makePlainList(defaultTab === 'main', tooniboy)
      : "<div class='empty-msg'>[MAIN] doesn't have this stream</div>";

    const embedsContent = tmdbEmbeds.length > 0
      ? makePlainList(defaultTab === 'embeds', tmdbEmbeds)
      : '<div class="empty-msg">No streams found</div>';

    return `
      <div class="server-content ${defaultTab === 'main' ? 'active' : ''}" id="tab-main">
        ${mainContent}
      </div>

      <div class="server-content ${defaultTab === 'embeds' ? 'active' : ''}" id="tab-embeds">
        ${embedsContent}
      </div>
    `;
  }
}
