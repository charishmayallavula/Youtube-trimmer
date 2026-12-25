(function () {
  'use strict';

  const openStudioUploadBtn = document.getElementById('openStudioUpload');
  const openDownloadsBtn = document.getElementById('openDownloadsBtn');
  const popupDownloadsBadge = document.getElementById('popupDownloadsBadge');
  const ytActiveCard = document.getElementById('ytActiveCard');
  const ytThumb = document.getElementById('ytThumb');
  const ytTitle = document.getElementById('ytTitle');
  const ytTimeMeta = document.getElementById('ytTimeMeta');
  const openStudioCurrentYtBtn = document.getElementById('openStudioCurrentYt');
  const loopQuickBtn = document.getElementById('loopQuickBtn');
  const ytUrlInput = document.getElementById('ytUrlInput');
  const openStudioYtUrlBtn = document.getElementById('openStudioYtUrl');
  const ytUrlError = document.getElementById('ytUrlError');
  const historyList = document.getElementById('historyList');
  const historyEmpty = document.getElementById('historyEmpty');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');

  let activeTabInfo = null;

  function openStudio(params) {
    const base = chrome.runtime.getURL('studio/studio.html');
    const query = new URLSearchParams(params || {}).toString();
    const url = query ? `${base}?${query}` : base;
    chrome.tabs.create({ url });
  }

  openStudioUploadBtn.addEventListener('click', () => {
    openStudio({ mode: 'upload' });
  });

  openDownloadsBtn.addEventListener('click', () => {
    openStudio({ mode: 'downloads' });
  });

  openStudioYtUrlBtn.addEventListener('click', () => {
    const raw = ytUrlInput.value.trim();
    const videoId = YTTime.extractYouTubeId(raw);
    if (!videoId) {
      ytUrlError.textContent = 'Please paste a valid YouTube video URL or 11-character ID.';
      ytUrlError.classList.remove('hidden');
      return;
    }
    ytUrlError.classList.add('hidden');
    const start = YTTime.extractYouTubeStart(raw);
    openStudio({ mode: 'youtube', v: videoId, start: Math.floor(start) });
  });

  ytUrlInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') openStudioYtUrlBtn.click();
  });

  ytUrlInput.addEventListener('input', () => {
    ytUrlError.classList.add('hidden');
  });

  // Detect active YouTube video tab
  async function detectActiveYouTubeTab() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.url) return;

      const videoId = YTTime.extractYouTubeId(tab.url);
      if (!videoId) return;

      activeTabInfo = {
        tabId: tab.id,
        videoId,
        url: tab.url,
        title: (tab.title || 'YouTube Video').replace(/\s*-\s*YouTube$/i, '').trim(),
        currentTime: YTTime.extractYouTubeStart(tab.url),
        duration: 0
      };

      ytThumb.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      ytTitle.textContent = activeTabInfo.title;
      ytTimeMeta.textContent = `${YTTime.formatTime(activeTabInfo.currentTime)} • YouTube`;
      ytActiveCard.classList.remove('hidden');

      // Query content script for live playback timestamp and duration
      try {
        const resp = await chrome.tabs.sendMessage(tab.id, { type: 'YT_TRIMMER_GET_INFO' });
        if (resp && resp.ok) {
          if (resp.title) {
            activeTabInfo.title = resp.title;
            ytTitle.textContent = resp.title;
          }
          activeTabInfo.currentTime = resp.currentTime || 0;
          activeTabInfo.duration = resp.duration || 0;
          const durText = activeTabInfo.duration > 0 ? YTTime.formatTime(activeTabInfo.duration) : '--:--';
          ytTimeMeta.textContent = `${YTTime.formatTime(activeTabInfo.currentTime)} / ${durText}`;
        }
      } catch (_) {
        // Content script may not be injected yet on already-open tabs before reload.
      }
    } catch (_) {
      // Ignore tab query errors
    }
  }

  openStudioCurrentYtBtn.addEventListener('click', () => {
    if (!activeTabInfo) return;
    openStudio({
      mode: 'youtube',
      v: activeTabInfo.videoId,
      title: activeTabInfo.title,
      start: Math.floor(activeTabInfo.currentTime || 0),
      duration: Math.floor(activeTabInfo.duration || 0),
      tabId: activeTabInfo.tabId
    });
  });

  loopQuickBtn.addEventListener('click', () => {
    if (!activeTabInfo) return;
    const start = Math.floor(activeTabInfo.currentTime || 0);
    const end =
      activeTabInfo.duration > start + 1
        ? Math.min(Math.floor(activeTabInfo.duration), start + 15)
        : start + 15;
    openStudio({
      mode: 'youtube',
      v: activeTabInfo.videoId,
      title: activeTabInfo.title,
      start,
      end,
      duration: Math.floor(activeTabInfo.duration || 0),
      tabId: activeTabInfo.tabId
    });
  });

  // Render recent trims from chrome.storage.local
  function renderHistory(items) {
    historyList.innerHTML = '';
    if (!Array.isArray(items) || items.length === 0) {
      historyEmpty.classList.remove('hidden');
      clearHistoryBtn.classList.add('hidden');
      return;
    }

    historyEmpty.classList.add('hidden');
    clearHistoryBtn.classList.remove('hidden');

    items.slice(0, 6).forEach((item) => {
      const li = document.createElement('li');
      li.className = 'history-item';

      const left = document.createElement('div');
      left.style.minWidth = '0';

      const name = document.createElement('div');
      name.className = 'history-name';
      name.textContent = item.name || 'Trimmed Clip';
      name.title = item.name || '';

      const sub = document.createElement('div');
      sub.className = 'history-sub';
      const range = `${YTTime.formatTime(item.start || 0)} → ${YTTime.formatTime(item.end || 0)}`;
      sub.textContent = item.sizeLabel ? `${range} • ${item.sizeLabel}` : range;

      left.appendChild(name);
      left.appendChild(sub);

      const badge = document.createElement('span');
      badge.className = `history-badge ${item.mode === 'youtube' ? 'yt' : 'upload'}`;
      badge.textContent = item.mode === 'youtube' ? 'YT' : (item.ext || 'VID');

      li.appendChild(left);
      li.appendChild(badge);
      historyList.appendChild(li);
    });
  }

  function loadHistory() {
    if (!chrome.storage || !chrome.storage.local) {
      renderHistory([]);
      return;
    }
    chrome.storage.local.get({ ytTrimmerHistory: [] }, (res) => {
      renderHistory(res.ytTrimmerHistory || []);
    });
  }

  clearHistoryBtn.addEventListener('click', () => {
    chrome.storage.local.set({ ytTrimmerHistory: [] }, () => renderHistory([]));
  });

  async function loadDownloadsBadge() {
    if (!globalThis.YTDownloadsDB) return;
    try {
      const stats = await YTDownloadsDB.getStats();
      if (stats.count > 0) {
        popupDownloadsBadge.textContent = String(stats.count);
        popupDownloadsBadge.classList.remove('hidden');
      } else {
        popupDownloadsBadge.classList.add('hidden');
      }
    } catch (_) {}
  }

  detectActiveYouTubeTab();
  loadHistory();
  loadDownloadsBadge();
})();
