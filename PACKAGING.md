# Packaging Ember Crypt

## 1. Play Offline (Single HTML File)

A ready-to-play standalone file is generated at:

- `release/ember-crypt-offline.html`

Just double-click it to play in Chrome, Edge, Firefox, or Safari — no server or Node.js required. The images and pixel font are built in, so it looks the same offline.

To regenerate it after making changes:

```bash
npm run build:standalone
```

## 2. Build a Windows `.exe` Locally

After downloading/exporting this project to your computer:

```bash
npm install
npm install --no-save electron electron-builder
npm run dist:win
```

That builds both a portable executable and an installer inside `dist-electron/`.
`--no-save` keeps these large tools out of the project, so a later `npm install` may
remove them. Run the second line again if `electron-builder` is not recognized.
