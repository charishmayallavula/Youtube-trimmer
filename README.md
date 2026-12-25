# YT Trimmer — Chrome Extension (Manifest V3)

**YT Trimmer** is a privacy-first Chrome extension that lets you upload any video file (including downloaded YouTube videos), enter an exact start and end time (or drag handles on a visual filmstrip timeline), preview the trimmed output, download it, and **watch all your downloaded videos directly inside the extension** — 100% locally with zero server uploads.

It also includes a **YouTube Link Clipper** mode that detects the active YouTube tab, lets you jump/loop any time range directly on YouTube, and generates shareable timestamped links and embed snippets.

---

## Features

### 1. Upload & Trim Video (Local File Trimmer)
- **Drag-and-drop or browse** any local video file (`MP4`, `WebM`, `MOV`, `MKV`, `M4V`, `OGV`).
- **Interactive filmstrip timeline** with draggable Start & End handles, playhead scrubber, and hover timestamp tooltips.
- **Flexible live time inputs**: accepts `HH:MM:SS`, `MM:SS`, `MM:SS.ms`, raw seconds (`90`), or `1m30s`.
- **Quick duration presets**: `15s`, `30s`, `60s`, `2m`, `Full`.
- **Keyboard shortcuts**: `Space` (play/pause), `I` (set start), `O` (set end), `L` (toggle loop), `←`/`→` (nudge ±1s, hold `Shift` for ±5s).
- **Trim → Preview → Modify → Download workflow**:
  - Click **Trim Video** to process your selected range locally and preview the output first (auto-download is optional and off by default).
  - **Modify Time & Re-Trim** to adjust start/end times on the original video.
  - **Trim This Clip Further** to load the trimmed output back into the editor (with a **Back to Original** button).
  - Dedicated **Download Clip** button and download icon to save your final video.
- **Export options**:
  - Auto-detected Chrome-supported formats (`WebM VP9+Opus`, `WebM VP8+Opus`, `MP4 H.264` where supported)
  - Quality selector (`Standard 2.5 Mbps`, `High 5 Mbps`, `Ultra 10 Mbps`)
  - Include/exclude audio and mute speakers while trimming
  - Pure-JS **WebM Duration metadata patcher** so exported clips display accurate duration and seek properly in players.

### 2. Downloads Library (Watch Inside Extension)
- Accessible from the **Downloads** tab in Studio or the **My Downloaded Videos** button in the toolbar popup (with a live count badge).
- **Saved in YT Trimmer (IndexedDB):** Every trimmed video you download is also saved locally inside the extension with an auto-captured thumbnail so you can **Watch** it in a built-in video player modal, **Download Again**, **Trim Further**, or **Delete** — without opening your Files folder.
- **Chrome Video Downloads:** Also lists recent video files from Chrome's download history via `chrome.downloads.search` with one-click **Play** and **Folder** buttons.
- Includes live filename search, total count & storage size badge, **Refresh**, and **Clear Saved** actions.

### 3. YouTube Link Clipper
- Automatically detects the active YouTube tab (`watch`, `shorts`, `youtu.be`, `embed`).
- Paste any YouTube URL to view its thumbnail and selected range badge, then open it directly on YouTube at the exact start time (avoids YouTube embed **Error 153** inside `chrome-extension://` pages).
- Control your open YouTube tab: **Play Range Once**, **Loop Range**, **Jump to Start**, **Stop Loop**.
- Copy shareable timestamp links (`?t=`), bounded embed URLs (`?start=&end=`), and HTML `<iframe>` snippets (with `referrerpolicy="strict-origin-when-cross-origin"`).

---

## Installation (Google Chrome)

1. Download or clone this repository — or extract **`yt-trimmer-extension.zip`**.
2. Open Chrome and go to `chrome://extensions/`.
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked**.
5. Select the `yt-trimmer/` folder (or the folder extracted from `yt-trimmer-extension.zip`) containing `manifest.json`.
6. Pin **YT Trimmer** from the extensions puzzle icon in Chrome's toolbar.

---

## Project Structure

```text
youtube_trimmer/
├── README.md
├── yt-trimmer-extension.zip       # Ready-to-extract extension package
└── yt-trimmer/
    ├── manifest.json              # Chrome Extension Manifest V3 config (v1.1.0)
    ├── README.md                  # Extension-local README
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
    └── utils/
        ├── time.js                # Time parsing, formatting, validation & YT URL helpers
        ├── trimmer.js             # Local HTML5/Canvas/Web Audio/MediaRecorder engine
        ├── webm-duration.js       # Pure-JS EBML WebM duration metadata patcher
        └── downloads-db.js        # IndexedDB store for saved trimmed videos & thumbnails
```

---

## Privacy, Permissions & Notes

- **100% Local & Private:** Uploaded videos never leave your device. All trimming runs locally via HTML5 Video, Canvas, Web Audio API, and `MediaRecorder`. Saved clips stay inside Chrome's local IndexedDB.
- **YouTube Terms Compliance:** YT Trimmer does **not** download streams directly from YouTube servers. Use **YouTube Link Clipper** for timestamped links & range looping, or use **Upload & Trim Video** with any video file you own or have downloaded.
- **Trim Speed:** Local trimming encodes the selected clip in real time (`1×` playback) to keep audio and video tightly synchronized. Keep the Studio tab active while trimming.
- **Permissions:**
  - `activeTab` & `tabs`: Detect active YouTube tabs and open Trimmer Studio.
  - `storage`: Save recent clip/trim history locally (trimmed video blobs are stored in IndexedDB).
  - `downloads`: List recent Chrome video downloads inside the **Downloads** tab and open/reveal them in their folder.
  - `host_permissions` (`*.youtube.com`, `youtu.be`): Enable active tab range looping and live timestamp reading.
- **Browser Compatibility:** Google Chrome or Chromium-based browsers (Edge, Brave, etc.) with Manifest V3, `MediaRecorder`, and IndexedDB support.
