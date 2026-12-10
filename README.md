# StreamX

StreamX is a browser-based IPTV and network stream player built with React, TypeScript, Vite, Tailwind CSS, HLS.js and Shaka Player. It supports M3U playlist import, channel browsing, favorites, profiles, network streams, EPG import, parental controls, backup/restore and PWA installation.

## Features

- M3U/M3U8 playlist import and management
- Channel search, grouping and favorites
- HLS, DASH and HTML5 playback
- Network stream management
- Multiple profiles with isolated favorites and history
- Parental PIN protection
- XMLTV EPG import and TV Guide
- Backup export/import
- Progressive Web App support

## Technology Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- HLS.js
- Shaka Player
- Zustand
- Vitest
- Playwright

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

Cloudflare Pages:

- Build command: `npm run build`
- Output directory: `dist`

## PWA

The application includes a web manifest and service worker. The service worker caches the application shell and static assets only. Live streams, playlist data and API responses are not cached.

## Browser Compatibility

Playback depends on browser codec and media source support. HLS, DASH and HTML5 stream compatibility varies by browser. Automated browser validation currently covers a Chromium smoke test only.

## Security Notes

No secrets or private credentials are stored in the repository. User data is stored locally in browser storage. Parental PINs use PBKDF2 with a random salt. Review all imported playlist and stream URLs before use.

## License

License pending owner confirmation. MIT is recommended but not applied automatically.

## Contributing

Please run lint, tests, TypeScript checks and the production build before submitting changes.
