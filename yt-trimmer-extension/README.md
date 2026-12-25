# YT Trimmer — Chrome Extension (Manifest V3)

**YT Trimmer** is a privacy-first Chrome extension that lets you upload any video file (including downloaded YouTube videos), select an exact start and end time on a visual timeline, preview the trimmed video, download it, and **watch all your downloaded videos right inside the extension** — 100% locally with zero server uploads.

It also includes a **YouTube Link Clipper** mode that detects the active YouTube tab, lets you jump/loop any time range directly on YouTube, and generates shareable timestamped links and embed snippets.

---

## Features

### 1. Upload & Trim Video Mode (Local File Trimmer)
- **Drag-and-drop or browse** any local video file (`MP4`, `WebM`, `MOV`, `MKV`, `M4V`, `OGV`).
- **Interactive filmstrip timeline** with draggable Start & End trim handles, playhead scrubber, and hover timestamp tooltips.
- **Flexible live time inputs**: accepts `HH:MM:SS`, `MM:SS`, `MM:SS.ms`, raw seconds (`90`), or `1m30s`.
- **Quick duration presets**: `15s`, `30s`, `60s`, `2m`, `Full`.
- **Keyboard shortcuts**: `Space` (play/pause), `I` (set start), `O` (set end), `L` (toggle loop), `←`/`→` (nudge ±1s, hold `Shift` for ±5s).
- **Export options**:
  - Auto-detected formats supported by Chrome (`WebM VP9+Opus`, `WebM VP8+Opus`, `MP4 H.264` where supported)
  - Quality selector (`Standard 2.5 Mbps`, `High 5 Mbps`, `Ultra 10 Mbps`)
  - Include/exclude audio, mute speakers while trimming, optional auto-download toggle (OFF by default so you review first)
  - Pure-JS **WebM Duration metadata patcher** so exported clips display accurate duration and seek properly in players.
- **Trimmed Output Preview first:** After trimming, the output clip plays right inside Studio with **Modify Time & Re-Trim**, **Trim This Clip Further** (loads the trimmed clip back into the editor while keeping a **Back to Original** button), and dedicated **Download Clip** button + download icon.

### 2. YouTube Link Clipper Mode
- Automatically detects the active YouTube tab (`watch`, `shorts`, `youtu.be`, `embed`).
- Paste any YouTube URL to preview its thumbnail, selected range badge, and open directly on YouTube at the exact start time (avoids YouTube embed Error 153 inside extension pages).
- Control your open YouTube tab: **Play Range Once**, **Loop Range**, **Jump to Start**, **Stop Loop**.
- Copy shareable timestamp links (`?t=`), bounded embed URLs (`?start=&end=`), and HTML `<iframe>` snippets (with `referrerpolicy="strict-origin-when-cross-origin"`).

### 3. Downloads Library (Watch Inside Extension)
- Accessible from the **Downloads** tab in Studio or the **My Downloaded Videos** button in the toolbar popup (with a live count badge).
- **Saved in YT Trimmer (IndexedDB):** Every trimmed video you download is saved locally inside the extension with an auto-captured thumbnail so you can **Watch** it in a built-in video player modal, **Download Again**, **Trim Further**, or **Delete** — without leaving Chrome or opening your Files folder.
- **Chrome Video Downloads:** Also lists recent video files from Chrome's download history via `chrome.downloads.search` with one-click **Play** and **Folder** buttons.
- Includes live filename search, total count & storage size badge, Refresh, and Clear Saved actions.

---

## How to Install in Google Chrome

1. **Extract the zip file** (`yt-trimmer-extension.zip`) to a permanent folder on your computer.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked**.
5. Select the extracted folder containing `manifest.json`.
6. Click the puzzle-piece icon in Chrome's toolbar and **pin YT Trimmer**.

> **Note:** Clicking the extension opens a compact popup with quick buttons for **Upload Video & Trim** and **My Downloaded Videos** — both open the full Trimmer Studio tab so file picking and playback stay uninterrupted.

---

## Project Structure

```text
yt-trimmer/
├── manifest.json              # Chrome Extension Manifest V3 config (v1.1.0)
├── icons/                     # Extension icons (16, 32, 48, 128 px)
├── popup/
│   ├── popup.html             # Toolbar popup UI
│   ├── popup.css              # Popup styling
│   └── popup.js               # Popup logic, active YouTube tab & downloads badge
├── studio/
│   ├── studio.html            # Full-tab Studio UI (Upload, YT Clipper, Downloads)
│   ├── studio.css             # Studio dark theme, timeline, library & modal styles
│   └── studio.js              # Player, timeline, trim engine, YT clipper & library
├── content/
│   └── youtube-content.js     # Lightweight YouTube tab range controller
├── utils/
│   ├── time.js                # Time parsing, formatting, validation & YT URL helpers
│   ├── trimmer.js             # Local HTML5/Canvas/Web Audio/MediaRecorder engine
│   ├── webm-duration.js       # Pure-JS EBML WebM duration metadata patcher
│   └── downloads-db.js        # IndexedDB store for saved trimmed videos & thumbnails
└── README.md
```

---

## Notes & Privacy

- **100% Local & Private:** Uploaded videos never leave your computer. All trimming runs locally via HTML5 Video, Canvas, Web Audio API, and `MediaRecorder`. Saved videos stay inside Chrome's local IndexedDB.
- **YouTube Link Clipper Mode** avoids embedding YouTube iframes inside `chrome-extension://` pages (which triggers YouTube Error 153).
- **YouTube Downloads:** To respect YouTube's Terms of Service and Chrome Web Store policies, YT Trimmer does **not** download streams directly from YouTube servers. Use **YouTube Link Clipper** for timestamped links & range looping, or switch to **Upload & Trim Video** with any video file you own or have downloaded.
- **Trim Speed:** Local trimming encodes the selected clip in real time (`1×` playback) to keep audio and video tightly synchronized. Keep the Studio tab active while exporting.
- **Browser Compatibility:** Requires Google Chrome (or Chromium-based browsers such as Edge/Brave) supporting Manifest V3, `MediaRecorder`, and IndexedDB.

## Permissions Explained

- `activeTab` & `tabs`: Detect when you are on a YouTube video tab and open Trimmer Studio.
- `storage`: Save your recent trim/clip history locally inside Chrome (actual trimmed video files are stored locally in IndexedDB).
- `downloads`: List recent video files from Chrome's download history inside the **Downloads** tab and let you open or reveal them in their folder.
- `host_permissions` (`*.youtube.com`, `youtu.be`): Enable active tab range looping and live timestamp reading.
