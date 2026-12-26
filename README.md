# Civil MCQ Practice & Mock Test (Offline Web App)

A 100% client-side, offline-capable MCQ Practice & Mock Test Web App built with clean semantic HTML, vanilla CSS, and vanilla JavaScript — no paid APIs, no backend, no build step. Works on both **Laptop** and **Android** browsers (with PWA support).

## Included Syllabus (50 Marks Each)
- **Paper A — Civil Engineering (10 Chapters · 50 Marks):**
  Structural Engineering (5), Engineering Survey (7), Construction Materials (6), Concrete Technology (5), Geotechnical Engineering (6), Construction Management (6), Estimating, Costing, Specification and Valuation (5), Engineering Drawing (4), Engineering Economics (3), Professional Practices (3).
- **Paper B — General Awareness & General Ability Test (50 Marks):**
  1. General Awareness and Contemporary Issues (1.1–1.16 combined pool = 25 marks)
  2. General Reasoning Test (2.1 Logical = 9, 2.2 Numerical = 8, 2.3 Spatial = 8)

## Pre-Populated Books / Writers
1. Civil Engineering Objective-MCQs (Er. Sunil Kumar Sah, SDE Ranjan Raj Bhattarai, Er. Gulam Rabbani, Er. Ravi Sah)
2. Objective Guide for Civil Engineers (Er. D. Parsad)
3. Civil Engineer's Objective Handbook (Er. Ram Kumar Shrestha)
4. General Awareness & Reasoning Test (Ramesh Parajuli, Tikaraj Kandel, Harish Chandra Singh Thakuri)
5. Comprehensive General Awareness & General Ability Test (Kuber Adhikari, Yogesh Panthi, Santosh Khadka)

## Quick Start (Local Hosting)
- **Windows:** Double-click `start_server.bat` → opens `http://localhost:8000` and prints your LAN IP for Android on the same Wi-Fi.
- **macOS / Linux:**
  ```bash
  python3 -m http.server 8000 --bind 0.0.0.0
  ```
- See `HOSTING_GUIDE.md` for Windows Firewall and Android Home Screen setup instructions.

## Key Features
- Offline `.docx` & text-based `.pdf` upload with **Paste Raw Text** fallback
- Manual Chapter/Topic & Writer tagging + inline `+ Add New Writer`
- Exact & near-duplicate detection with side-by-side **Staging/Review** screen
- **Chapter Test** (all writers combined) and **By Writer** (strictly filtered + Writer × Chapter matrix)
- **Mock Test** (50 marks, 30:00 timer, auto-submit, proportional sampling, shortfall fallback, detailed report)
- **Wrong Bank** with filtering & Retry mode, plus **History** and **JSON Backup/Restore** for syncing between devices.

## Android APK
An offline Android WebView wrapper lives in `android/` and packages the root web app files directly (single source of truth).
- **Build:** `bash android/build_apk.sh` (requires Android SDK `build-tools;35.0.0`, `platforms;android-35`, JDK, `zip`, and Python Pillow).
- **Output:** `CivilMCQ-v1.2.1.apk` (gitignored), signed with `android/civilmcq-release.jks` (gitignored).
- Supports IndexedDB/localStorage, native `.docx`/`.pdf`/`.txt`/`.json` file picker, native Save dialog for JSON backup export, Android Back button, and rotation-safe mock tests.

