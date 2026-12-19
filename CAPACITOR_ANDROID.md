# Opening ArogyaPulse in Android Studio (Capacitor)

## 1. Point the mobile build at your hosted backend
The AI Symptom Triage screen calls `/api/triage` on the Express server so `GEMINI_API_KEY` stays off the device.

1. Publish this app so it has a live HTTPS URL (for example: `https://your-app.run.app`).
2. Create a `.env.local` (or `.env.production`) file before building for Android:
   ```env
   VITE_API_BASE_URL="https://your-app.run.app"
   ```

## 2. Generate and sync the Android project
Run these commands from the project root:

```bash
npm install
npm run cap:add:android   # Run once to create the android/ folder
npm run cap:sync          # Builds dist/ and copies it into android/
npm run cap:android       # Opens the project in Android Studio
```

On subsequent code changes, just run:

```bash
npm run cap:sync
```

## 3. Build / Run in Android Studio
1. Wait for Gradle Sync to finish.
2. Select an Android emulator or connected phone and click **Run**.
3. For a Play Store build, use **Build -> Generate Signed App Bundle / APK**.

## Notes
- `capacitor.config.ts` uses `appId: "in.arogyapulse.app"` and `webDir: "dist"`.
- `server.ts` already allows CORS requests from Capacitor origins (`https://localhost`, `capacitor://localhost`, `http://localhost`). Add extra domains via `ALLOWED_ORIGINS` if needed.
