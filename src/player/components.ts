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

function emptyState(title: string, subtitle: string): string {
  return `
    <div class="empty-state" role="status">
      <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="3"></rect>
        <path d="M10 9.5l4.5 2.5L10 14.5z" fill="currentColor" stroke="none"></path>
      </svg>
      <div class="empty-title">${escapeHtml(title)}</div>
      <div class="empty-sub">${escapeHtml(subtitle)}</div>
    </div>`;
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

function renderZixoBtn(isActive: boolean, activeLangLabel?: string): string {
  const label = isActive && activeLangLabel ? `Zixo · ${activeLangLabel}` : 'Zixo';
  return `
    <button type="button" class="srv-btn has-ripple has-sub ${isActive ? 'active' : ''}" data-action="zixo-picker" data-server="Zixo">
      <span class="srv-name">${escapeHtml(label)}</span>
      <span class="srv-right">
        <svg class="srv-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        <span class="green-dot" aria-hidden="true"></span>
      </span>
    </button>`;
}

export function renderZixoPicker(type: string, tmdbEmbeds: any[]): string {
  if (type === 'ani') return '';
  const zixoStreams = (tmdbEmbeds || []).filter((s: any) => s.server === 'Zixo');
  if (!zixoStreams.length) return '';

  const buttons = zixoStreams.map((s: any) => {
    const lbl = s.langLabel || s.server;
    return `
      <button type="button" class="zp-lang-btn has-ripple"
        data-action="zixo-lang"
        data-url="${escapeHtml(s.url)}"
        data-lang-code="${escapeHtml(s.langCode || '')}"
        data-lang-label="${escapeHtml(lbl)}"
        data-name="${escapeHtml('Zixo · ' + lbl)}">
        <span class="zp-lang-label">${escapeHtml(lbl)}</span>
      </button>`;
  }).join('');

  return `
    <div id="zixo-picker-overlay" aria-hidden="true">
      <div id="zixo-picker" role="dialog" aria-modal="true" aria-label="Select Zixo language">
        <div class="zp-header">
          <div class="zp-titles">
            <div class="zp-title">Select Language</div>
            <div class="zp-subtitle">Zixo · choose audio</div>
          </div>
          <button type="button" class="close-btn has-ripple" data-action="close-zixo-picker" aria-label="Close language picker">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="zp-grid">
          ${buttons}
        </div>
      </div>
    </div>`;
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

function makePlainButtons(tabActive: boolean, streams: any[], activeUrl: string): string {
  if (!streams.length) return '';
  let targetUrl: string | null = null;
  if (tabActive) {
    targetUrl = streams.some(s => s.url === activeUrl) ? activeUrl : streams[0].url;
  }
  let activeMarked = false;
  return streams.map(s => {
    let isActive = false;
    if (tabActive && !activeMarked && targetUrl && s.url === targetUrl) {
      isActive = true;
      activeMarked = true;
    }
    return renderServerBtn(s, isActive);
  }).join('');
}

function makeGroups(tabActive: boolean, groups: { label: string; streams: any[] }[], activeUrl: string): string {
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

  if (type === 'ani') {
    const subReanime = reanime.filter(s => s.type === 'sub');
    const dubReanime = reanime.filter(s => s.type === 'dub');

    const vsSub = aniEmbeds.filter(e => e.server.includes('Vidstream') && e.type === 'sub');
    const vsDub = aniEmbeds.filter(e => e.server.includes('Vidstream') && e.type === 'dub');
    const hPlay = aniEmbeds.filter(e => e.server === 'H-PLAY');

    const kaiSub = aniEmbeds.filter(e => e.server === 'KAI HD' && e.type === 'sub');
    const kaiDub = aniEmbeds.filter(e => e.server === 'KAI HD' && e.type === 'dub');

    const mainContent = reanime.length > 0
      ? (makeGroups(defaultTab === 'main-hd', [
          { label: 'SUB', streams: subReanime },
          { label: 'DUB', streams: dubReanime }
        ], activeUrl) || emptyState('No streams in MAIN HD', 'Try VS EMBED, H EMBED or KAI EMBED.'))
      : emptyState('No streams in MAIN HD', 'Try VS EMBED, H EMBED or KAI EMBED.');

    const vsContent = (vsSub.length || vsDub.length)
      ? makeGroups(defaultTab === 'vs-embed', [
          { label: 'SUB', streams: vsSub },
          { label: 'DUB', streams: vsDub }
        ], activeUrl)
      : emptyState('No streams in VS EMBED', 'Try another tab or choose a different server.');

    const hContent = hPlay.length
      ? `<div class="btn-grid">${makePlainButtons(defaultTab === 'h-embed', hPlay, activeUrl)}</div>`
      : emptyState('No streams in H EMBED', 'Try VS EMBED or KAI EMBED.');

    const kaiContent = (kaiSub.length || kaiDub.length)
      ? makeGroups(defaultTab === 'kai-embed', [
          { label: 'SUB', streams: kaiSub },
          { label: 'DUB', streams: kaiDub }
        ], activeUrl)
      : emptyState('No streams in KAI EMBED', 'Try another tab or choose a different server.');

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
    const zixoStreams = tmdbEmbeds.filter((s: any) => s.server === 'Zixo');
    const normalEmbeds = tmdbEmbeds.filter((s: any) => s.server !== 'Zixo');

    const activeZixo = defaultTab === 'embeds'
      ? zixoStreams.find((s: any) => s.url === activeUrl)
      : null;

    const normalButtons = makePlainButtons(defaultTab === 'embeds', normalEmbeds, activeUrl);
    const zixoBtn = zixoStreams.length
      ? renderZixoBtn(!!activeZixo, activeZixo ? (activeZixo.langLabel || activeZixo.server) : '')
      : '';

    const mainContent = tooniboy.length > 0
      ? `<div class="btn-grid">${makePlainButtons(defaultTab === 'main', tooniboy, activeUrl)}</div>`
      : emptyState('No streams in MAIN', 'Try the EMBEDS tab or pick another provider.');

    const embedsContent = (normalButtons || zixoBtn)
      ? `<div class="btn-grid">${normalButtons}${zixoBtn}</div>`
      : emptyState('No streams in EMBEDS', 'Try another provider or switch to MAIN.');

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
