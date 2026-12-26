export const getPlayerStyles = () => `
  :root {
    --glass-bg: rgba(17, 18, 21, 0.86);
    --glass-bg-strong: rgba(22, 23, 27, 0.92);
    --glass-border: rgba(255, 255, 255, 0.10);
    --glass-highlight: rgba(255, 255, 255, 0.06);
    --surface: rgba(255, 255, 255, 0.055);
    --surface-hover: rgba(255, 255, 255, 0.085);
    --surface-active: rgba(255, 255, 255, 0.14);
    --border-active: rgba(255, 255, 255, 0.26);
    --text: #F4F5F7;
    --text-muted: #9AA1AC;
    --accent: #34D399;
    --danger: #F87171;
    --danger-soft: rgba(248, 113, 113, 0.12);
    --btn-size: 40px;
    --btn-opacity: 0.5;
    --shadow-menu: 0 24px 70px rgba(0, 0, 0, 0.72), 0 2px 10px rgba(0, 0, 0, 0.45);
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  html, body {
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
    color-scheme: dark;
  }

  body {
    background: #000;
    color: var(--text);
    overflow: hidden;
    height: 100vh;
    height: 100dvh;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  button, input { font-family: inherit; }
  button { -webkit-appearance: none; appearance: none; }

  button:focus-visible,
  input:focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.55);
    outline-offset: 2px;
  }

  #player-wrapper {
    width: 100%;
    aspect-ratio: 16 / 9;
    max-height: 100vh;
    max-height: 100dvh;
    max-width: calc(100vh * 16 / 9);
    max-width: calc(100dvh * 16 / 9);
    position: relative;
    background: #000;
    overflow: hidden;
    isolation: isolate;
  }

  iframe {
    width: 100%;
    height: 100%;
    border: none;
    display: block;
    background: #000;
  }

  /* Backdrop */
  #menu-backdrop {
    position: absolute;
    inset: 0;
    z-index: 900;
    background: rgba(0, 0, 0, 0.48);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 0.18s ease, visibility 0s linear 0.18s;
  }
  #player-wrapper.menu-open #menu-backdrop {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transition: opacity 0.2s ease, visibility 0s;
  }
  #player-wrapper:not(.menu-open) #menu-backdrop {
    pointer-events: none !important;
  }

  /* Ripple */
  .has-ripple { position: relative; overflow: hidden; }
  .ripple {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.18);
    transform: scale(0);
    animation: ripple-anim 0.55s ease-out;
    pointer-events: none;
  }
  @keyframes ripple-anim {
    to { transform: scale(4); opacity: 0; }
  }

  /* Floating trigger (default top-right) */
  #float-btn {
    position: absolute;
    top: 12px;
    right: 12px;
    bottom: auto;
    left: auto;
    width: var(--btn-size);
    height: var(--btn-size);
    padding: 0;
    line-height: 1;
    background: var(--glass-bg);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
    border: 1px solid var(--glass-border);
    border-radius: 50%;
    z-index: 920;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--text);
    opacity: var(--btn-opacity);
    touch-action: none;
    transition: opacity 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, visibility 0s;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4), inset 0 1px 0 var(--glass-highlight);
  }
  #float-btn:hover { background: var(--glass-bg-strong); }
  #float-btn:active { transform: scale(0.96); }
  #float-btn svg {
    width: 52%;
    height: 52%;
    fill: currentColor;
    pointer-events: none;
    display: block;
  }
  #player-wrapper.menu-open #float-btn {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }
  #float-btn.dragging {
    opacity: 1;
    transform: scale(1.05);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55), inset 0 1px 0 var(--glass-highlight);
    cursor: grabbing;
  }

  /* Server menu */
  #server-menu {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(0.96);
    width: 90%;
    max-width: 400px;
    height: 85%;
    max-height: 85%;
    max-height: min(85%, 460px);
    background: var(--glass-bg);
    backdrop-filter: blur(24px) saturate(145%);
    -webkit-backdrop-filter: blur(24px) saturate(145%);
    border: 1px solid var(--glass-border);
    border-radius: 18px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    z-index: 1000;
    box-shadow: var(--shadow-menu), inset 0 1px 0 var(--glass-highlight);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 0.16s ease, transform 0.18s ease, visibility 0s linear 0.16s;
  }
  #server-menu.open {
    opacity: 1;
    visibility: visible;
    transform: translate(-50%, -50%) scale(1);
    pointer-events: auto;
    transition: opacity 0.2s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), visibility 0s;
  }
  #server-menu:not(.open),
  #server-menu:not(.open) * {
    pointer-events: none !important;
  }

  /* Top navigation */
  .menu-top-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    flex-shrink: 0;
  }
  .menu-nav-btns {
    position: relative;
    display: flex;
    gap: 2px;
    background: rgba(255, 255, 255, 0.055);
    border: 1px solid rgba(255, 255, 255, 0.07);
    padding: 3px;
    border-radius: 12px;
  }
  .nav-indicator {
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.13);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
    z-index: 0;
    opacity: 0;
    pointer-events: none;
    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), width 0.25s cubic-bezier(0.22, 1, 0.36, 1), height 0.25s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.15s ease;
  }
  #server-menu.open .nav-indicator { opacity: 1; }

  .nav-btn {
    position: relative;
    z-index: 1;
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.01em;
    cursor: pointer;
    padding: 7px 14px;
    border-radius: 9px;
    transition: color 0.2s ease;
    outline: none;
    white-space: nowrap;
  }
  .nav-btn:hover { color: var(--text); }
  .nav-btn.active { color: var(--text); }

  .close-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.06);
    color: var(--text-muted);
    cursor: pointer;
    border-radius: 10px;
    transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
    outline: none;
  }
  .close-btn svg {
    width: 16px;
    height: 16px;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    fill: none;
  }
  .close-btn:hover {
    color: var(--text);
    background: rgba(255, 255, 255, 0.09);
    border-color: rgba(255, 255, 255, 0.12);
  }

  /* Views */
  .menu-view {
    display: none;
    flex-direction: column;
    flex: 1 1 auto;
    min-height: 0;
    gap: 8px;
  }
  .menu-view.active {
    display: flex;
    animation: viewIn 0.2s ease both;
  }
  @keyframes viewIn {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Group tabs */
  .tabs-container {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding: 2px 1px;
    scrollbar-width: none;
    flex-shrink: 0;
    position: relative;
  }
  .tabs-container::-webkit-scrollbar { display: none; }

  .tab-btn {
    flex: 0 0 auto;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.06);
    color: var(--text-muted);
    padding: 7px 12px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
    outline: none;
    overflow: hidden;
    position: relative;
    display: inline-flex;
    align-items: center;
    max-width: 120px;
  }
  .tab-btn:hover {
    color: var(--text);
    background: rgba(255, 255, 255, 0.08);
  }
  .tab-btn.active {
    background: rgba(255, 255, 255, 0.14);
    color: var(--text);
    border-color: var(--border-active);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  }
  .tab-btn.dead {
    color: var(--danger);
    background: var(--danger-soft);
    border-color: rgba(248, 113, 113, 0.22);
  }
  .tab-text {
    display: inline-block;
    white-space: nowrap;
    will-change: transform;
  }
  .tab-text.slide {
    animation: slideTabText 4.2s ease-in-out infinite alternate;
  }
  @keyframes slideTabText {
    0%, 12% { transform: translateX(0); }
    88%, 100% { transform: translateX(var(--shift, -20px)); }
  }

  /* Server list */
  .server-content {
    display: none;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
    flex: 1 1 auto;
    min-height: 0;
    padding-right: 4px;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-y;
  }
  .server-content.active { display: flex; }
  .server-content::-webkit-scrollbar { width: 4px; }
  .server-content::-webkit-scrollbar-track { background: transparent; }
  .server-content::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.18);
    border-radius: 999px;
  }

  .group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex-shrink: 0;
  }
  .group-label {
    font-size: 10px;
    color: var(--text-muted);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-top: 2px;
  }
  .btn-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .srv-btn {
    min-height: 42px;
    background: rgba(255, 255, 255, 0.055);
    border: 1px solid rgba(255, 255, 255, 0.06);
    color: #DDE1E7;
    padding: 9px 11px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    text-align: left;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.12s ease, box-shadow 0.18s ease;
    outline: none;
  }
  .srv-btn:hover {
    background: var(--surface-hover);
    color: var(--text);
  }
  .srv-btn:active { transform: scale(0.985); }
  .srv-btn.active {
    background: var(--surface-active);
    color: var(--text);
    border-color: var(--border-active);
    font-weight: 600;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 4px 14px rgba(0, 0, 0, 0.22);
  }
  .srv-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }
  .green-dot {
    width: 7px;
    height: 7px;
    flex: 0 0 auto;
    background: var(--accent);
    border-radius: 50%;
    box-shadow: 0 0 8px rgba(52, 211, 153, 0.7);
    display: none;
  }
  .srv-btn.active .green-dot { display: block; }

  /* Premium empty state */
  .empty-state {
    margin: auto 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 6px;
    padding: 16px 10px;
    color: var(--text-muted);
  }
  .empty-icon {
    width: 30px;
    height: 30px;
    color: var(--text-muted);
    opacity: 0.55;
    flex: 0 0 auto;
  }
  .empty-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text);
    letter-spacing: 0.01em;
    line-height: 1.35;
  }
  .empty-sub {
    font-size: 11px;
    color: var(--text-muted);
    line-height: 1.45;
    max-width: 240px;
  }

  /* Settings */
  .settings-view {
    flex: 1 1 auto;
    min-height: 0;
    padding: 4px 2px;
    gap: 18px;
    overflow-y: auto;
  }
  .setting-item {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .setting-label {
    font-size: 12.5px;
    color: var(--text);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 600;
    gap: 12px;
  }
  .setting-value {
    color: var(--text-muted);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.06);
    padding: 2px 7px;
    border-radius: 6px;
    font-size: 11.5px;
  }
  .setting-slider {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 4px;
    border-radius: 999px;
    background: linear-gradient(
      to right,
      rgba(255, 255, 255, 0.85) 0%,
      rgba(255, 255, 255, 0.85) var(--fill, 50%),
      rgba(255, 255, 255, 0.14) var(--fill, 50%),
      rgba(255, 255, 255, 0.14) 100%
    );
    outline: none;
    cursor: pointer;
  }
  .setting-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #F4F5F7;
    border: 1px solid rgba(0, 0, 0, 0.2);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
    cursor: grab;
  }
  .setting-slider::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #F4F5F7;
    border: 1px solid rgba(0, 0, 0, 0.2);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
    cursor: grab;
  }
  .setting-hint {
    font-size: 11px;
    color: var(--text-muted);
    text-align: left;
    line-height: 1.5;
    margin-top: 2px;
  }
  .settings-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 2px;
  }
  .reset-btn {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 36px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    line-height: 1.1;
    white-space: nowrap;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.09);
    color: var(--text);
    font-size: 12px;
    font-weight: 600;
    padding: 0 12px;
    border-radius: 9px;
    cursor: pointer;
    transition: background 0.2s ease, border-color 0.2s ease;
    outline: none;
  }
  .reset-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.16);
  }

  /* Spinner */
  #glass-spinner {
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: 1050;
    width: 44px;
    height: 44px;
    margin: -22px 0 0 -22px;
    border-radius: 50%;
    border: 2.5px solid rgba(255, 255, 255, 0.14);
    border-top-color: rgba(255, 255, 255, 0.92);
    box-shadow: 0 0 24px rgba(0, 0, 0, 0.55);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    animation: spin 0.9s linear infinite;
    transition: opacity 0.18s ease, visibility 0s linear 0.18s;
  }
  #glass-spinner.show {
    opacity: 1;
    visibility: visible;
    transition: opacity 0.18s ease, visibility 0s;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Toast */
  #toast-notification {
    position: absolute;
    top: 12px;
    left: 50%;
    transform: translateX(-50%) translateY(-8px);
    z-index: 1100;
    max-width: calc(100% - 24px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    background: var(--glass-bg-strong);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid var(--glass-border);
    padding: 8px 14px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    color: var(--text);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 0.22s ease, transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 0.22s;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5), inset 0 1px 0 var(--glass-highlight);
  }
  #toast-notification.show {
    opacity: 1;
    visibility: visible;
    transform: translateX(-50%) translateY(0);
    transition: opacity 0.22s ease, transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), visibility 0s;
  }

  /* Compact mode (small wrapper height) */
  #player-wrapper.is-compact #server-menu {
    width: 96%;
    max-width: 440px;
    height: 94%;
    max-height: 94%;
    padding: 8px;
    gap: 6px;
    border-radius: 15px;
  }
  #player-wrapper.is-compact .menu-top-nav { padding-bottom: 6px; }
  #player-wrapper.is-compact .menu-nav-btns { padding: 2px; border-radius: 10px; }
  #player-wrapper.is-compact .nav-btn { font-size: 12px; padding: 5px 10px; border-radius: 8px; }
  #player-wrapper.is-compact .nav-indicator { border-radius: 8px; }
  #player-wrapper.is-compact .close-btn { width: 30px; height: 30px; border-radius: 9px; }
  #player-wrapper.is-compact .close-btn svg { width: 14px; height: 14px; }
  #player-wrapper.is-compact .menu-view { gap: 6px; }
  #player-wrapper.is-compact .tabs-container { gap: 5px; padding-bottom: 1px; }
  #player-wrapper.is-compact .tab-btn { padding: 5px 10px; font-size: 11.5px; border-radius: 9px; max-width: 108px; }
  #player-wrapper.is-compact .server-content { gap: 6px; padding-right: 3px; }
  #player-wrapper.is-compact .group { gap: 4px; }
  #player-wrapper.is-compact .group-label { font-size: 9.5px; margin-top: 1px; }
  #player-wrapper.is-compact .btn-grid { gap: 6px; }
  #player-wrapper.is-compact .srv-btn { min-height: 40px; padding: 7px 9px; font-size: 12.5px; border-radius: 9px; }
  #player-wrapper.is-compact .settings-view { gap: 14px; padding: 2px 0; }
  #player-wrapper.is-compact .setting-item { gap: 8px; }
  #player-wrapper.is-compact .setting-hint { font-size: 10.5px; }
  #player-wrapper.is-compact .settings-actions { gap: 6px; }
  #player-wrapper.is-compact .reset-btn { min-height: 32px; font-size: 11.5px; padding: 0 10px; border-radius: 8px; }
  #player-wrapper.is-compact #toast-notification { top: 6px; padding: 6px 12px; font-size: 11px; }
  #player-wrapper.is-compact .empty-state { padding: 10px 8px; gap: 5px; }
  #player-wrapper.is-compact .empty-icon { width: 24px; height: 24px; }
  #player-wrapper.is-compact .empty-title { font-size: 12px; }
  #player-wrapper.is-compact .empty-sub { font-size: 10.5px; }

  #player-wrapper.is-ultra-compact #server-menu {
    width: 98%;
    max-width: 460px;
    height: 98%;
    max-height: 98%;
    padding: 6px;
    gap: 4px;
    border-radius: 12px;
  }
  #player-wrapper.is-ultra-compact .menu-top-nav { padding-bottom: 4px; }
  #player-wrapper.is-ultra-compact .menu-nav-btns { padding: 2px; border-radius: 9px; }
  #player-wrapper.is-ultra-compact .nav-btn { font-size: 11.5px; padding: 4px 8px; border-radius: 7px; }
  #player-wrapper.is-ultra-compact .nav-indicator { border-radius: 7px; }
  #player-wrapper.is-ultra-compact .close-btn { width: 26px; height: 26px; border-radius: 8px; }
  #player-wrapper.is-ultra-compact .close-btn svg { width: 13px; height: 13px; }
  #player-wrapper.is-ultra-compact .menu-view { gap: 4px; }
  #player-wrapper.is-ultra-compact .tabs-container { gap: 4px; padding: 0 0 1px; }
  #player-wrapper.is-ultra-compact .tab-btn { padding: 4px 8px; font-size: 11px; border-radius: 8px; max-width: 92px; }
  #player-wrapper.is-ultra-compact .server-content { gap: 4px; padding-right: 2px; }
  #player-wrapper.is-ultra-compact .group { gap: 3px; }
  #player-wrapper.is-ultra-compact .group-label { font-size: 9px; margin-top: 0; }
  #player-wrapper.is-ultra-compact .btn-grid { gap: 4px; }
  #player-wrapper.is-ultra-compact .srv-btn { min-height: 38px; padding: 6px 8px; font-size: 12px; border-radius: 8px; gap: 6px; }
  #player-wrapper.is-ultra-compact .green-dot { width: 6px; height: 6px; }
  #player-wrapper.is-ultra-compact .settings-view { gap: 12px; padding: 0; }
  #player-wrapper.is-ultra-compact .setting-label { font-size: 12px; }
  #player-wrapper.is-ultra-compact .setting-hint { display: none; }
  #player-wrapper.is-ultra-compact .setting-slider { height: 3px; }
  #player-wrapper.is-ultra-compact .settings-actions { gap: 6px; }
  #player-wrapper.is-ultra-compact .reset-btn { min-height: 30px; font-size: 10.5px; padding: 0 8px; border-radius: 8px; }
  #player-wrapper.is-ultra-compact #toast-notification { top: 4px; padding: 5px 10px; font-size: 10.5px; }
  #player-wrapper.is-ultra-compact .empty-state { padding: 8px 6px; gap: 4px; }
  #player-wrapper.is-ultra-compact .empty-icon { width: 20px; height: 20px; }
  #player-wrapper.is-ultra-compact .empty-title { font-size: 11.5px; }
  #player-wrapper.is-ultra-compact .empty-sub { font-size: 10px; max-width: 200px; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
