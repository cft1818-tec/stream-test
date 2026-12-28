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
    gap: 5px;
    cursor: pointer;
    color: var(--text);
    opacity: var(--btn-opacity);
    touch-action: none;
    transition: opacity 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease, visibility 0s;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4), inset 0 1px 0 var(--glass-highlight);
  }
  #float-btn:hover { background: var(--glass-bg-strong); }
  #float-btn:active { transform: scale(0.96); }

  /* Dots + ring wrapper (auto-aligns ring with dots in both modes) */
  #float-btn .float-dots-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    width: calc(var(--btn-size) * 0.52);
    height: calc(var(--btn-size) * 0.52);
    aspect-ratio: 1 / 1;
  }
  #float-btn .float-dots {
    width: 100%;
    height: 100%;
    fill: currentColor;
    pointer-events: none;
    display: block;
  }

  #float-btn .float-label {
    display: none;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--text);
    max-width: 92px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    pointer-events: none;
  }
  #float-btn.has-label {
    width: auto;
    min-width: var(--btn-size);
    padding: 0 10px 0 8px;
    border-radius: 999px;
  }
  #float-btn.has-label .float-label { display: inline-block; }

  /* Circular loading ring — hugs dots (wrapper-sized, works in both circle & pill) */
  #float-btn .float-ring {
    position: absolute;
    inset: -3px;
    border-radius: 50%;
    border: 2px solid transparent;
    border-top-color: rgba(255, 255, 255, 0.9);
    box-sizing: border-box;
    opacity: 0;
    pointer-events: none;
    animation: spin 0.8s linear infinite;
    transition: opacity 0.15s ease;
  }
  #float-btn.is-loading .float-ring { opacity: 1; }

  /* Quick-switch arrows (only visible with .has-arrows) */
  #float-btn .float-arrow {
    display: none;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 100%;
    flex: 0 0 auto;
    cursor: pointer;
    color: var(--text-muted);
    opacity: 0.65;
    transition: opacity 0.15s ease, color 0.15s ease, transform 0.12s ease;
    touch-action: none;
  }
  #float-btn.has-arrows .float-arrow { display: inline-flex; }
  #float-btn .float-arrow:hover { opacity: 1; color: var(--text); }
  #float-btn .float-arrow:active { transform: scale(0.9); }
  #float-btn .float-arrow svg {
    width: 12px;
    height: 12px;
    pointer-events: none;
    display: block;
  }
  #float-btn .float-arrow svg polyline {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* Pill layout when arrows are shown */
  #float-btn.has-label.has-arrows {
    padding: 0 4px;
    gap: 4px;
  }
  #float-btn.has-label.has-arrows .float-label {
    max-width: 78px;
  }

  #float-btn.auto-dimmed {
    opacity: max(0.15, calc(var(--btn-opacity) * 0.5));
  }
  #float-btn.is-loading {
    opacity: 1;
    border-color: rgba(255, 255, 255, 0.28);
    animation: floatLoadPulse 1.4s ease-in-out infinite;
  }
  @keyframes floatLoadPulse {
    0%, 100% { box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45), 0 0 0 0 rgba(255, 255, 255, 0.14), inset 0 1px 0 var(--glass-highlight); }
    50% { box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45), 0 0 0 4px rgba(255, 255, 255, 0.04), inset 0 1px 0 var(--glass-highlight); }
  }

  #float-btn.float-animating {
    transition: left 0.28s cubic-bezier(0.22, 1, 0.36, 1), top 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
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
  .srv-right {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex: 0 0 auto;
  }
  .srv-chevron {
    width: 13px;
    height: 13px;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
    opacity: 0.55;
  }
  .srv-btn.active .srv-chevron { opacity: 0.85; }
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
    gap: 16px;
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

  /* Toggles */
  .toggle-list {
    display: flex;
    flex-direction: column;
    gap: 11px;
    padding-top: 2px;
  }
  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .toggle-title {
    font-size: 12.5px;
    color: var(--text);
    font-weight: 500;
    line-height: 1.25;
  }
  .toggle-switch {
    position: relative;
    display: inline-flex;
    width: 38px;
    height: 22px;
    flex-shrink: 0;
    cursor: pointer;
  }
  .toggle-switch input {
    opacity: 0;
    width: 0;
    height: 0;
    position: absolute;
  }
  .toggle-slider {
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.10);
    border-radius: 999px;
    transition: background 0.2s ease, border-color 0.2s ease;
  }
  .toggle-slider::before {
    content: '';
    position: absolute;
    width: 16px;
    height: 16px;
    left: 2px;
    top: 2px;
    border-radius: 50%;
    background: #DDE1E7;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
    transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease;
  }
  .toggle-switch input:checked + .toggle-slider {
    background: rgba(52, 211, 153, 0.30);
    border-color: rgba(52, 211, 153, 0.45);
  }
  .toggle-switch input:checked + .toggle-slider::before {
    transform: translateX(16px);
    background: #F4F5F7;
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

  /* Zixo language picker overlay */
  #zixo-picker-overlay {
    position: absolute;
    inset: 0;
    z-index: 1005;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    background: rgba(0, 0, 0, 0.58);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 0.18s ease, visibility 0s linear 0.18s;
  }
  #zixo-picker-overlay.open {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transition: opacity 0.2s ease, visibility 0s;
  }
  #zixo-picker-overlay:not(.open),
  #zixo-picker-overlay:not(.open) * {
    pointer-events: none !important;
  }

  #zixo-picker {
    width: 88%;
    max-width: 340px;
    max-height: 88%;
    background: var(--glass-bg-strong);
    backdrop-filter: blur(24px) saturate(145%);
    -webkit-backdrop-filter: blur(24px) saturate(145%);
    border: 1px solid var(--glass-border);
    border-radius: 16px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    box-shadow: var(--shadow-menu), inset 0 1px 0 var(--glass-highlight);
    transform: translateY(6px) scale(0.96);
    transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  }
  #zixo-picker-overlay.open #zixo-picker {
    transform: translateY(0) scale(1);
  }

  .zp-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    flex-shrink: 0;
    gap: 10px;
  }
  .zp-titles { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .zp-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
    letter-spacing: 0.01em;
  }
  .zp-subtitle {
    font-size: 11px;
    color: var(--text-muted);
    font-weight: 500;
  }
  .zp-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 7px;
    overflow-y: auto;
    padding-right: 3px;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-y;
    flex: 1 1 auto;
    min-height: 0;
  }
  .zp-grid::-webkit-scrollbar { width: 4px; }
  .zp-grid::-webkit-scrollbar-track { background: transparent; }
  .zp-grid::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.18);
    border-radius: 999px;
  }
  .zp-lang-btn {
    min-height: 40px;
    background: rgba(255, 255, 255, 0.055);
    border: 1px solid rgba(255, 255, 255, 0.06);
    color: #DDE1E7;
    padding: 8px 10px;
    border-radius: 9px;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.12s ease;
    outline: none;
  }
  .zp-lang-btn:hover {
    background: var(--surface-hover);
    color: var(--text);
    border-color: rgba(255, 255, 255, 0.14);
  }
  .zp-lang-btn:active { transform: scale(0.98); }
  .zp-lang-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }

  /* Error card */
  #error-card {
    position: absolute;
    inset: 0;
    z-index: 890;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 0.18s ease, visibility 0s linear 0.18s;
  }
  #error-card.show {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transition: opacity 0.2s ease, visibility 0s;
  }
  #error-card:not(.show),
  #error-card:not(.show) * {
    pointer-events: none !important;
  }
  .ec-inner {
    width: 84%;
    max-width: 300px;
    background: var(--glass-bg-strong);
    backdrop-filter: blur(22px) saturate(145%);
    -webkit-backdrop-filter: blur(22px) saturate(145%);
    border: 1px solid var(--glass-border);
    border-radius: 14px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 6px;
    box-shadow: var(--shadow-menu), inset 0 1px 0 var(--glass-highlight);
  }
  .ec-icon {
    width: 24px;
    height: 24px;
    color: var(--danger);
    opacity: 0.9;
    flex: 0 0 auto;
  }
  .ec-icon svg { width: 100%; height: 100%; display: block; }
  .ec-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
    letter-spacing: 0.01em;
  }
  .ec-msg {
    font-size: 11.5px;
    color: var(--text-muted);
    line-height: 1.4;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .ec-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    justify-content: center;
    width: 100%;
    margin-top: 4px;
  }
  .ec-btn {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 32px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    white-space: nowrap;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.09);
    color: var(--text);
    font-size: 11.5px;
    font-weight: 600;
    padding: 0 10px;
    border-radius: 8px;
    cursor: pointer;
    transition: background 0.2s ease, border-color 0.2s ease;
    outline: none;
  }
  .ec-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.16);
  }
  .ec-btn-primary {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.18);
  }
  .ec-btn-primary:hover {
    background: rgba(255, 255, 255, 0.16);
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
  #toast-notification.toast-success::before,
  #toast-notification.toast-error::before,
  #toast-notification.toast-loading::before {
    content: '';
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    margin-right: 6px;
    vertical-align: middle;
    background: #fff;
  }
  #toast-notification.toast-success { border-color: rgba(52, 211, 153, 0.32); }
  #toast-notification.toast-success::before { background: var(--accent); box-shadow: 0 0 8px rgba(52, 211, 153, 0.7); }
  #toast-notification.toast-error { border-color: rgba(248, 113, 113, 0.35); }
  #toast-notification.toast-error::before { background: var(--danger); box-shadow: 0 0 8px rgba(248, 113, 113, 0.7); }
  #toast-notification.toast-loading::before { background: rgba(255, 255, 255, 0.75); }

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
  #player-wrapper.is-compact .settings-view { gap: 13px; padding: 2px 0; }
  #player-wrapper.is-compact .setting-item { gap: 8px; }
  #player-wrapper.is-compact .toggle-list { gap: 9px; }
  #player-wrapper.is-compact .toggle-title { font-size: 12px; }
  #player-wrapper.is-compact .setting-hint { font-size: 10.5px; }
  #player-wrapper.is-compact .settings-actions { gap: 6px; }
  #player-wrapper.is-compact .reset-btn { min-height: 32px; font-size: 11.5px; padding: 0 10px; border-radius: 8px; }
  #player-wrapper.is-compact #toast-notification { top: 6px; padding: 6px 12px; font-size: 11px; }
  #player-wrapper.is-compact .empty-state { padding: 10px 8px; gap: 5px; }
  #player-wrapper.is-compact .empty-icon { width: 24px; height: 24px; }
  #player-wrapper.is-compact .empty-title { font-size: 12px; }
  #player-wrapper.is-compact .empty-sub { font-size: 10.5px; }
  #player-wrapper.is-compact #zixo-picker { width: 94%; max-width: 380px; max-height: 94%; padding: 9px; gap: 7px; border-radius: 14px; }
  #player-wrapper.is-compact .zp-header { padding-bottom: 6px; }
  #player-wrapper.is-compact .zp-title { font-size: 12.5px; }
  #player-wrapper.is-compact .zp-subtitle { font-size: 10.5px; }
  #player-wrapper.is-compact .zp-grid { gap: 6px; }
  #player-wrapper.is-compact .zp-lang-btn { min-height: 36px; padding: 6px 8px; font-size: 12px; border-radius: 8px; }
  #player-wrapper.is-compact #error-card { padding: 6px; }
  #player-wrapper.is-compact .ec-inner { padding: 9px; gap: 5px; border-radius: 12px; }
  #player-wrapper.is-compact .ec-btn { min-height: 30px; font-size: 11px; padding: 0 8px; border-radius: 7px; }
  #player-wrapper.is-compact #float-btn.has-label.has-arrows .float-label { max-width: 64px; }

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
  #player-wrapper.is-ultra-compact .srv-chevron { width: 12px; height: 12px; }
  #player-wrapper.is-ultra-compact .settings-view { gap: 11px; padding: 0; }
  #player-wrapper.is-ultra-compact .setting-label { font-size: 12px; }
  #player-wrapper.is-ultra-compact .toggle-list { gap: 8px; }
  #player-wrapper.is-ultra-compact .toggle-title { font-size: 11.5px; }
  #player-wrapper.is-ultra-compact .toggle-switch { width: 34px; height: 20px; }
  #player-wrapper.is-ultra-compact .toggle-slider::before { width: 14px; height: 14px; }
  #player-wrapper.is-ultra-compact .toggle-switch input:checked + .toggle-slider::before { transform: translateX(14px); }
  #player-wrapper.is-ultra-compact .setting-hint { display: none; }
  #player-wrapper.is-ultra-compact .setting-slider { height: 3px; }
  #player-wrapper.is-ultra-compact .settings-actions { gap: 6px; }
  #player-wrapper.is-ultra-compact .reset-btn { min-height: 30px; font-size: 10.5px; padding: 0 8px; border-radius: 8px; }
  #player-wrapper.is-ultra-compact #toast-notification { top: 4px; padding: 5px 10px; font-size: 10.5px; }
  #player-wrapper.is-ultra-compact .empty-state { padding: 8px 6px; gap: 4px; }
  #player-wrapper.is-ultra-compact .empty-icon { width: 20px; height: 20px; }
  #player-wrapper.is-ultra-compact .empty-title { font-size: 11.5px; }
  #player-wrapper.is-ultra-compact .empty-sub { font-size: 10px; max-width: 200px; }
  #player-wrapper.is-ultra-compact #zixo-picker { width: 96%; max-width: 400px; max-height: 96%; padding: 6px; gap: 5px; border-radius: 12px; }
  #player-wrapper.is-ultra-compact .zp-header { padding-bottom: 4px; }
  #player-wrapper.is-ultra-compact .zp-title { font-size: 12px; }
  #player-wrapper.is-ultra-compact .zp-subtitle { display: none; }
  #player-wrapper.is-ultra-compact .zp-grid { gap: 4px; }
  #player-wrapper.is-ultra-compact .zp-lang-btn { min-height: 32px; padding: 5px 6px; font-size: 11px; border-radius: 8px; }
  #player-wrapper.is-ultra-compact .ec-inner { padding: 8px; gap: 4px; border-radius: 10px; }
  #player-wrapper.is-ultra-compact .ec-icon { width: 18px; height: 18px; }
  #player-wrapper.is-ultra-compact .ec-title { font-size: 11.5px; }
  #player-wrapper.is-ultra-compact .ec-msg { font-size: 10.5px; }
  #player-wrapper.is-ultra-compact .ec-btn { min-height: 28px; font-size: 10.5px; padding: 0 7px; border-radius: 7px; }

  /* Ultra-compact trigger: hide label, keep arrows for compact pill */
  #player-wrapper.is-ultra-compact #float-btn .float-label {
    display: none;
  }
  #player-wrapper.is-ultra-compact #float-btn.has-arrows {
    padding: 0 2px;
    gap: 2px;
  }
  #player-wrapper.is-ultra-compact #float-btn.has-label:not(.has-arrows) {
    padding: 0;
    border-radius: 50%;
    width: var(--btn-size);
    min-width: 0;
  }

  /* When menu is open, toast relocates to bottom so it doesn't cover the menu header.
     Placed AFTER compact/ultra-compact so it wins specificity (all 3-1-0) for top. */
  #player-wrapper.menu-open #toast-notification {
    top: auto;
    bottom: 10px;
    transform: translateX(-50%) translateY(8px);
  }
  #player-wrapper.menu-open #toast-notification.show {
    transform: translateX(-50%) translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
