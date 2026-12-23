# Local Hosting Guide (Windows Laptop + Android over Wi-Fi)

## 1. Folder Structure
Keep all files together in one folder, for example `C:\civil-mcq-app\`:

```text
civil-mcq-app/
├── index.html          # Semantic HTML5 app shell (all 6 tabs + staging modal)
├── styles.css          # Responsive vanilla CSS (Light & Dark themes)
├── db.js               # IndexedDB storage layer + JSON backup/restore
├── parsers.js          # 100% offline .docx, .pdf, raw text parser & duplicate detector
├── app.js              # Full app logic (upload, chapter/writer tests, mock test, wrong bank, history)
├── manifest.json       # PWA manifest ("Add to Home Screen")
├── sw.js               # Offline-first service worker
├── icons/
│   ├── icon-192.png
│   └── icon-512.png
├── start_server.bat    # One-click Windows local server launcher
└── HOSTING_GUIDE.md    # This guide
```

## 2. Quick Start on Windows
1. Make sure **Python 3** is installed (`python --version` in Command Prompt).
2. Double-click **`start_server.bat`**.
3. Your laptop browser automatically opens **`http://localhost:8000`**.
4. The terminal prints your **LAN IPv4 address** (for example `http://192.168.1.42:8000`).

> **Manual command (Windows / macOS / Linux):**
> ```bash
> cd path/to/civil-mcq-app
> python -m http.server 8000 --bind 0.0.0.0
> ```

## 3. Connect from Your Android Phone (Same Wi-Fi)
1. Ensure both your **laptop** and **Android phone** are connected to the **same Wi-Fi network** (or mobile hotspot).
2. Find your laptop's LAN IP:
   - **Windows:** Open Command Prompt → run `ipconfig` → copy **IPv4 Address** (e.g., `192.168.1.42`).
   - **macOS/Linux:** Run `hostname -I` or `ifconfig`.
3. On Android Chrome, open: **`http://192.168.1.42:8000`** (replace with your IP).
4. Tap Chrome menu (`⋮`) → **Add to Home screen** so it behaves like a dedicated app.

## 4. Windows Firewall Notes (If Android Can't Reach the IP)
- When Windows prompts "Allow Python to communicate on networks", check **Private networks** and click **Allow**.
- To open port `8000` manually (run Command Prompt as **Administrator**):
  ```bat
  netsh advfirewall firewall add rule name="Civil MCQ Local Server 8000" dir=in action=allow protocol=TCP localport=8000 profile=private
  ```
- Also verify your Wi-Fi router does **not** have "AP / Client Isolation" enabled.

## 5. Offline Storage & Syncing (Important)
- **IndexedDB is per device & per browser origin.** Data uploaded on `http://localhost:8000` (laptop) is separate from `http://192.168.1.42:8000` (Android).
- To sync your full question bank, writers, wrong logs, and mock history between devices:
  1. On Laptop → **Upload/Bank** → click **Export JSON Backup**.
  2. Transfer the `.json` file to your phone (USB, WhatsApp, Nearby Share, Bluetooth).
  3. On Android → **Upload/Bank** → tap **Import JSON (Merge)** or **Restore (Replace All)**.

## 6. PWA & Offline Service Worker Note
- Service Workers (`sw.js`) are enabled automatically on `http://localhost:8000` (secure context).
- On plain HTTP LAN URLs (`http://192.168.x.x:8000`), browsers restrict Service Workers for security, so the app gracefully skips SW registration without errors while **still working 100% smoothly** as a local app with full IndexedDB storage and offline `.docx`/`.pdf` parsing.
