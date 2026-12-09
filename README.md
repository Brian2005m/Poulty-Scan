# PoultryScan — Offline Poultry Disease Detector

PoultryScan (`com.poultryscan.app`, `v1.0.5`) is an offline-first, cross-platform poultry fecal disease screening, biosecurity management, and tele-veterinary application supporting **Web PWA**, **Android (`API 24–37`)**, and **Apple (`iOS/iPadOS/macOS`)**.

## Download Android APK

- **Latest Signed Release (`v1.0.5`):** [releases/PoultryScan-v1.0.5.apk](releases/PoultryScan-v1.0.5.apk)
- **Direct Download Link:** [`PoultryScan-v1.0.5.apk`](https://github.com/Brian2005m/Poulty-Scan/raw/main/releases/PoultryScan-v1.0.5.apk)

> Enable **Install unknown apps** on your Android device if installing the `.apk` directly outside Google Play.

## Key Features

- **On-Device Fecal Screening:** Local HTML5 Canvas computer vision classification across 9 poultry health categories (`Normal`, `Coccidiosis`, `Newcastle Disease`, `Gumboro`, `Salmonellosis`, `E. coli`, `Avian Influenza`, `Internal Parasites`, and `Nutritional Deficiency`) with inconclusive image-quality gates and 3-worker batch screening.
- **Offline Persistence & Reference Guide:** IndexedDB scan history, searchable 9-category disease encyclopedia, and instant English (`en`) / Swahili (`sw`) switching.
- **Biosecurity & Outbreak Risk Engine:** 14-item biosecurity checklist paired with a 0–100 Outbreak Risk Score calculator.
- **Optional Cloud Sync & Tele-Vet:** Firebase Email/Password authentication (verified accounts), Cloud Firestore scan sync, and real-time farmer–veterinarian case chat.
- **Cross-Platform Install & APK Inspector:** Installable Workbox PWA (Chrome, Edge, iOS/iPadOS Safari, macOS Safari), Android APK/AAB, Apple Xcode target, and client-side `.apk` package inspector.

## Run Locally

**Prerequisites:** Node.js & npm

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` if configuring optional Firebase or Gemini environment variables.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build production web assets:
   ```bash
   npm run build
   ```

## Clinical Disclaimer

PoultryScan is an advisory screening aid and does not replace physical veterinary examination or laboratory testing. Consult a licensed poultry veterinarian before medicating or culling birds.
