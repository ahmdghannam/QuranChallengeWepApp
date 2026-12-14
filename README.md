# Quran Challenge Web

A responsive React and TypeScript browser version of Quran Challenge. English and Arabic interfaces, light and dark themes, four practice modes, schedule configuration, and progress history are included. App data is stored locally in the current browser.

**Live website:** https://ahmdghannam.github.io/QuranChallengeWepApp/

## Run locally

```sh
npm install
npm run dev
```

## Verify and build

```sh
npm run typecheck
npm run build
npm run preview
```

## Quran data

The app bundles the same verse dataset and Surah names as the mobile app in `src/data/`. The source workbook is retained at `DataFiles/QuranVerses.xlsx`; regenerate the JSON after installing dependencies with:

```sh
npm run build:quran-data
```

Quran text is included in the production bundle, so practice rounds do not require a network connection.

## Browser reminder limitations

Reminder times and windows are saved locally. Browser notifications require explicit permission and a supported browser. This static web app can only schedule reminders while its page is open; delivery after the site is closed is not guaranteed. Reliable closed-site push reminders would require a service worker and a push-delivery backend.

## Data and privacy

No account is required. Preferences, reminder configuration, pinned mode, and the most recent 100 practice records remain in this browser's local storage. Clearing site data removes them. Browser storage does not sync with the mobile app or other devices.
