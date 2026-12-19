# Packaging Ember Crypt

## 1. Play Offline (Single HTML File)

A ready-to-play standalone file is generated at:

- `release/ember-crypt-offline.html`

Just double-click it to play in Chrome, Edge, Firefox, or Safari — no server or Node.js required. (When offline, the browser automatically falls back to monospace if Google Fonts can't load.)

To regenerate it after making changes:

```bash
npm run build:standalone
```

## 2. Build a Windows `.exe` Locally

After downloading/exporting this project to your computer:

```bash
npm install
npm install --save-dev electron electron-builder
npm run dist:win
```

That builds both a portable executable and an installer inside `dist-electron/`.
