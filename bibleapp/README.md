# Selah

Selah is a small, responsive Bible reading and prayer companion built with React and Vite. Its daily schedule, selected reading, and completion marks are stored locally in the browser.

## Bible reader

The **Bible** tab includes the 39-book Old Testament and 27-book New Testament, with searchable book lists, chapter selection, previous/next chapter navigation, and offline translation selection:

- World English Bible (WEB), sourced from the [official WEB HTML download](https://ebible.org/Scriptures/eng-web_html.zip). Translation and public-domain details are available at [eBible.org](https://ebible.org/eng-web/copyright.htm).
- King James Version (KJV), sourced from the [eBible.org USFX download](https://ebible.org/Scriptures/eng-kjv_usfx.zip). The eBible.org details page identifies it as public domain outside the United Kingdom; see its [copyright note](https://ebible.org/find/details.php?id=eng-kjv).
- American Standard Version (ASV, 1901), sourced from the [eBible.org USFX download](https://ebible.org/Scriptures/eng-asv_usfx.zip), which identifies it as public domain.

The app bundles all three 66-book texts and precaches them for offline reading. KJV and ASV footnotes are omitted except where an otherwise empty verse number needs a textual-variant note. Copyrighted translations such as NIV, NLT, NKJV, ESV, AMP, and GNT are not bundled because offline redistribution requires the appropriate license.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, then serve the `dist` folder over HTTPS (or localhost). The installed service worker caches the app shell and same-origin assets after the first visit so the app can be reopened offline.

## Android and iOS apps

Selah uses Capacitor to package the same reader as a native app. The complete web app and Bible files are bundled locally; no remote web server is required at runtime.

```sh
npm install
npm run cap:sync
npm run cap:open:android
```

Open the generated Android project in Android Studio and run it on a device or emulator. On macOS, use `npm run cap:open:ios` to open the iOS project in Xcode. After changing web assets, run `npm run cap:sync` to rebuild and copy them into the native projects.

Android builds require Android Studio and the Android SDK. iOS builds require macOS and Xcode.

## Daily reminders and encouragement

Add prayer or Bible-reading moments in **My rhythms**, choose their times and days, and enable notifications with the bell. You can also set a time for the daily encouragement: a rotating Scripture or gentle reminder to keep going.

The streak reminder uses native scheduled notifications on Android and iOS, so the operating system can deliver it while Selah is closed. Selah schedules the next 30 days and cancels a day's reminder when reading or prayer is completed. Device notification permission is required, and battery settings may affect delivery time. Browser notifications are checked only while Selah is open; background delivery in a browser requires a push-notification service.

## Privacy

Selah works without accounts or an internet connection after installation (or after the first browser visit, when its offline cache is created). Your routines, journal, bookmarks, and progress stay on this device and are not synced with other devices. The app includes the WEB, KJV, and ASV Bible texts; other translations are not downloaded from the internet.

The browser version uses its service worker to cache the app shell and bundled Bible files for later offline use. Native Android and iOS builds bundle those files with the app. Browser reminders require Selah to be open; native scheduled reminders can be delivered while the app is closed, subject to device permissions and settings.
