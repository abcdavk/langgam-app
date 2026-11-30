# Langgam App: handoff context

This file records verified project context and recent session outcomes so another
agent can continue work without treating historical build results as current.
The history below was reviewed on 2026-11-30; re-check the working tree and run
targeted validation before relying on any status described as historical.

## Project shape

- Langgam is an Expo / React Native mobile app using Expo SDK 58, React Native
  0.88, TypeScript, and Expo Router. Read `AGENTS.md` for the repository's
  required Expo workflow and platform rules.
- Routes are in `src/app/`: the tab routes include Home (`(tabs)/index.tsx`),
  Explore (`(tabs)/explore.tsx`), and Connect (`(tabs)/connect.tsx`); song detail
  is `song/[id].tsx`.
- Song state and mutations live in `src/context/songs-context.tsx`. Song data
  supports a title, notes, lyrics, chord placements, custom-song status, and
  created/last-selected timestamps.
- Platform-specific services use Expo/Metro filename resolution. Song storage
  and file transfer have shared entry points plus native and web implementations
  under `src/services/`. The common song JSON parse/serialize logic is in
  `src/services/song-file-format.ts`.
- Android USB serial support is implemented in
  `src/services/usb-serial.android.ts`; `src/services/usb-serial.ts` is the
  unavailable-platform implementation and reports that USB serial is Android
  only.

## Recent work reviewed (2026-11-30)

### Song management and editing

- The Home screen was expanded with recently opened and recently added song
  content. Selection history is persisted through the songs context.
- Song add/edit flows include a manual lyrics and chord editor. Chords are
  represented as positions in the lyric text; shared song data and validation
  stay in the context rather than being duplicated in route components.
- Song JSON import/export uses `song-file-format.ts`, with native and web file
  handling separated into `song-file-transfer.native.ts` and
  `song-file-transfer.web.ts`. Native persistence is in
  `song-storage.native.ts`; web storage has its own implementation.
- A prior request to find “Sekar Anyelir” and generate a YAML file did not
  produce a file: the reviewed candidate was “Lir-Ilir”, and the source's
  notation licensing was unclear. Do not assume that content was added.

### USB serial / Arduino

- USB serial support was first attempted with `expo-usb-serial`, then migrated
  to `react-native-usb-serialport-for-android` 0.5.0. The current Android
  service lists devices, requests permission, opens a connection with the
  requested baud rate and 8-N-1 settings, and converts received hexadecimal
  data to bytes.
- `patches/react-native-usb-serialport-for-android+0.5.0.patch` is a persistent
  `patch-package` patch. It scopes the permission broadcast to the app package,
  uses a device-specific request code, and sets a mutable `PendingIntent` on
  Android 12+. It also removes `jcenter()`, enables `BuildConfig`, and aligns
  the library's React dependency with `react-android`. Check this patch if
  changing the package version or native USB permission flow.
- USB permission and connection behavior must be verified on a physical Android
  device; a successful TypeScript check or web run does not exercise USB.

### Android build and packaging

- Windows Android builds previously failed when Ninja/CMake object paths exceeded
  the Windows path limit. `plugins/with-windows-cmake-object-paths.js` applies
  only on Windows and sets `expo.android.cmakeObjectPathMax` to `0`; it is
  registered in `app.json` so the setting survives native prebuilds.
- If a Windows Android build fails because Gradle cannot resolve the Android SDK
  path, ensure `android/local.properties` exists and points to the SDK installed
  on that machine (for example, `sdk.dir=C:/Users/<username>/AppData/Local/Android/Sdk`).
  Ask the developer/Codebase agent to replace `<username>` with the current
  Windows username and adjust the path if needed. Use forward slashes or properly
  escaped backslashes; this machine-specific file is ignored by Git and must not
  be committed.
- In the reviewed session, local `expo run:android` / debug APK generation
  succeeded after that plugin was applied. This is a historical result, not a
  guarantee that the current checkout builds.
- An EAS build encountered the USB library's Gradle `jcenter()` and
  `BuildConfig` issues. The persistent patch was updated, but that session ended
  without another EAS build, so a patched EAS APK was **not verified there**.
- `eas.json` currently specifies an APK for the `development` profile;
  `preview` is internal distribution and `production` auto-increments the app
  version. Check the actual profile and build output when preparing a release.
- A device reported an install conflict for package
  `com.abcdavk.langgamapp`. The diagnosis was a likely signing-certificate
  mismatch with the installed app. Installing a differently signed APK as an
  update will fail; uninstalling can delete local app data. For an update, use
  the original signing key.
- The Android launcher icon configuration already points at the Langgam
  foreground, background, and monochrome assets in `app.json`. A new native
  build is required for an installed app to show changed launcher assets;
  Expo Go continues to show its own icon.

## Validation notes and known caveats

- Historical checks reported lint errors in `song-chord-sheet.tsx` and
  `use-color-scheme.web.ts`, and a TypeScript `ref` error in
  `src/components/app-tabs.web.tsx`. Treat these as leads only: re-run lint and
  `npx tsc --noEmit` before attributing them to the current branch.
- Some sessions only verified formatting (`git diff --check`) or inspected
  configuration; those checks do not prove native USB operation or a successful
  EAS build.
- Recent commit history includes `41e0dce` (`feat: add song management and USB
  serial`); the reviewed checkout is newer and includes the USB package
  migration. Check `git log` before relying on session-era commit references.
- The working tree was already modified during this review. Inspect `git status`
  and preserve existing user changes; do not reset or discard them as cleanup.