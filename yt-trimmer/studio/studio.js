(function () {
  'use strict';

  // ==================== DOM REFERENCES ====================
  const tabUpload = document.getElementById('tabUpload');
  const tabYoutube = document.getElementById('tabYoutube');
  const tabDownloads = document.getElementById('tabDownloads');
  const downloadsCountBadge = document.getElementById('downloadsCountBadge');
  const panelUpload = document.getElementById('panelUpload');
  const panelYoutube = document.getElementById('panelYoutube');
  const panelDownloads = document.getElementById('panelDownloads');

  // Upload mode elements
  const dropzone = document.getElementById('dropzone');
  const videoFileInput = document.getElementById('videoFileInput');
  const chooseFileBtn = document.getElementById('chooseFileBtn');
  const editorLayout = document.getElementById('editorLayout');
  const previewVideo = document.getElementById('previewVideo');
  const stageBadge = document.getElementById('stageBadge');
  const jumpStartBtn = document.getElementById('jumpStartBtn');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const jumpEndBtn = document.getElementById('jumpEndBtn');
  const loopToggleBtn = document.getElementById('loopToggleBtn');
  const muteToggleBtn = document.getElementById('muteToggleBtn');
  const volOnIcon = document.getElementById('volOnIcon');
  const volOffIcon = document.getElementById('volOffIcon');
  const currentTimeLabel = document.getElementById('currentTimeLabel');
  const totalDurationLabel = document.getElementById('totalDurationLabel');
  const restoreOriginalBtn = document.getElementById('restoreOriginalBtn');
  const changeVideoBtn = document.getElementById('changeVideoBtn');

  // Timeline elements
  const timelineTrack = document.getElementById('timelineTrack');
  const filmstrip = document.getElementById('filmstrip');
  const maskLeft = document.getElementById('maskLeft');
  const maskRight = document.getElementById('maskRight');
  const selectionWindow = document.getElementById('selectionWindow');
  const handleStart = document.getElementById('handleStart');
  const handleEnd = document.getElementById('handleEnd');
  const playhead = document.getElementById('playhead');
  const hoverTooltip = document.getElementById('hoverTooltip');
  const timelineClipSummary = document.getElementById('timelineClipSummary');

  // Sidebar metadata & controls
  const metaFileName = document.getElementById('metaFileName');
  const metaResolution = document.getElementById('metaResolution');
  const metaDuration = document.getElementById('metaDuration');
  const metaSize = document.getElementById('metaSize');
  const startTimeInput = document.getElementById('startTimeInput');
  const endTimeInput = document.getElementById('endTimeInput');
  const setStartCurrentBtn = document.getElementById('setStartCurrentBtn');
  const setEndCurrentBtn = document.getElementById('setEndCurrentBtn');
  const clipDurationReadout = document.getElementById('clipDurationReadout');
  const rangeError = document.getElementById('rangeError');
  const outputNameInput = document.getElementById('outputNameInput');
  const formatSelect = document.getElementById('formatSelect');
  const qualitySelect = document.getElementById('qualitySelect');
  const includeAudioCheck = document.getElementById('includeAudioCheck');
  const muteMonitorCheck = document.getElementById('muteMonitorCheck');
  const autoDownloadCheck = document.getElementById('autoDownloadCheck');
  const estimatedSizeLabel = document.getElementById('estimatedSizeLabel');
  const exportBtn = document.getElementById('exportBtn');

  // Progress & Result cards
  const progressCard = document.getElementById('progressCard');
  const progressPercent = document.getElementById('progressPercent');
  const progressFill = document.getElementById('progressFill');
  const progressTimeText = document.getElementById('progressTimeText');
  const progressEtaText = document.getElementById('progressEtaText');
  const cancelExportBtn = document.getElementById('cancelExportBtn');

  const resultCard = document.getElementById('resultCard');
  const resultTitle = document.getElementById('resultTitle');
  const resultStats = document.getElementById('resultStats');
  const resultVideo = document.getElementById('resultVideo');
  const downloadResultIconBtn = document.getElementById('downloadResultIconBtn');
  const downloadResultBtn = document.getElementById('downloadResultBtn');
  const trimAnotherBtn = document.getElementById('trimAnotherBtn');
  const useResultForEditBtn = document.getElementById('useResultForEditBtn');

  // YouTube mode elements
  const ytClipUrlInput = document.getElementById('ytClipUrlInput');
  const loadYtBtn = document.getElementById('loadYtBtn');
  const ytClipUrlError = document.getElementById('ytClipUrlError');
  const ytEmptyState = document.getElementById('ytEmptyState');
  const ytPlayerWrap = document.getElementById('ytPlayerWrap');
  const ytStageThumb = document.getElementById('ytStageThumb');
  const ytRangeBadge = document.getElementById('ytRangeBadge');
  const ytWatchAtStartBtn = document.getElementById('ytWatchAtStartBtn');
  const ytLoadedTitle = document.getElementById('ytLoadedTitle');
  const ytOpenOriginalLink = document.getElementById('ytOpenOriginalLink');
  const ytStartInput = document.getElementById('ytStartInput');
  const ytEndInput = document.getElementById('ytEndInput');
  const ytPullStartBtn = document.getElementById('ytPullStartBtn');
  const ytPullEndBtn = document.getElementById('ytPullEndBtn');
  const ytClipDuration = document.getElementById('ytClipDuration');
  const ytRangeError = document.getElementById('ytRangeError');
  const ytPreviewRangeBtn = document.getElementById('ytPreviewRangeBtn');
  const ytTabControlCard = document.getElementById('ytTabControlCard');
  const ytTabPlayOnceBtn = document.getElementById('ytTabPlayOnceBtn');
  const ytTabLoopBtn = document.getElementById('ytTabLoopBtn');
  const ytTabJumpBtn = document.getElementById('ytTabJumpBtn');
  const ytTabStopBtn = document.getElementById('ytTabStopBtn');
  const ytShareLinkOut = document.getElementById('ytShareLinkOut');
  const ytEmbedUrlOut = document.getElementById('ytEmbedUrlOut');
  const ytIframeCodeOut = document.getElementById('ytIframeCodeOut');
  const copyShareLinkBtn = document.getElementById('copyShareLinkBtn');
  const copyEmbedUrlBtn = document.getElementById('copyEmbedUrlBtn');
  const copyIframeBtn = document.getElementById('copyIframeBtn');
  const saveYtClipBtn = document.getElementById('saveYtClipBtn');

  // Downloads library elements
  const downloadsSearchInput = document.getElementById('downloadsSearchInput');
  const refreshDownloadsBtn = document.getElementById('refreshDownloadsBtn');
  const clearSavedDownloadsBtn = document.getElementById('clearSavedDownloadsBtn');
  const savedLibraryStats = document.getElementById('savedLibraryStats');
  const savedDownloadsEmpty = document.getElementById('savedDownloadsEmpty');
  const savedDownloadsGrid = document.getElementById('savedDownloadsGrid');
  const goUploadFromDownloadsBtn = document.getElementById('goUploadFromDownloadsBtn');
  const chromeDownloadsCount = document.getElementById('chromeDownloadsCount');
  const chromeDownloadsEmpty = document.getElementById('chromeDownloadsEmpty');
  const chromeDownloadsList = document.getElementById('chromeDownloadsList');

  // In-extension video modal elements
  const videoModal = document.getElementById('videoModal');
  const modalVideoTitle = document.getElementById('modalVideoTitle');
  const modalVideoMeta = document.getElementById('modalVideoMeta');
  const modalVideoPlayer = document.getElementById('modalVideoPlayer');
  const closeVideoModalBtn = document.getElementById('closeVideoModalBtn');
  const modalTrimFurtherBtn = document.getElementById('modalTrimFurtherBtn');
  const modalDownloadBtn = document.getElementById('modalDownloadBtn');

  const toastEl = document.getElementById('toast');

  // ==================== STATE ====================
  const state = {
    mode: 'upload',
    file: null,
    originalFile: null,
    objectUrl: null,
    duration: 0,
    startTime: 0,
    endTime: 0,
    loopSelection: true,
    isExporting: false,
    exportAbort: null,
    thumbAbort: null,
    resultUrl: null,
    resultBlob: null,
    resultMeta: null,
    resultSavedToLibrary: false,
    resultFilename: '',
    outputNameManuallyEdited: false,
    dragging: null, // 'start' | 'end' | 'seek' | null
    // Downloads modal state
    savedClips: [],
    chromeVideoDownloads: [],
    modalClipRecord: null,
    modalObjectUrl: null,
    // YouTube state
    ytVideoId: null,
    ytTitle: '',
    ytDuration: 0,
    ytTabId: null
  };

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 2600);
  }

  function saveHistory(entry) {
    if (!chrome || !chrome.storage || !chrome.storage.local) return;
    chrome.storage.local.get({ ytTrimmerHistory: [] }, (res) => {
      const next = [entry, ...(res.ytTrimmerHistory || [])].slice(0, 20);
      chrome.storage.local.set({ ytTrimmerHistory: next });
    });
  }

  // ==================== MODE SWITCHING ====================
  function setMode(mode) {
    state.mode = mode;
    const isUpload = mode === 'upload';
    const isYt = mode === 'youtube';
    const isDl = mode === 'downloads';

    tabUpload.classList.toggle('active', isUpload);
    tabUpload.setAttribute('aria-selected', String(isUpload));
    tabYoutube.classList.toggle('active', isYt);
    tabYoutube.setAttribute('aria-selected', String(isYt));
    tabDownloads.classList.toggle('active', isDl);
    tabDownloads.setAttribute('aria-selected', String(isDl));

    panelUpload.classList.toggle('hidden', !isUpload);
    panelYoutube.classList.toggle('hidden', !isYt);
    panelDownloads.classList.toggle('hidden', !isDl);

    if (isDl) {
      refreshDownloadsLibrary();
    }
  }

  tabUpload.addEventListener('click', () => setMode('upload'));
  tabYoutube.addEventListener('click', () => setMode('youtube'));
  tabDownloads.addEventListener('click', () => setMode('downloads'));
  goUploadFromDownloadsBtn.addEventListener('click', () => setMode('upload'));

  // ==================== SUPPORTED FORMATS ====================
  function populateFormatOptions() {
    const formats = YTTrimmer.getSupportedFormats();
    formatSelect.innerHTML = '';
    if (!formats.length) {
      const opt = document.createElement('option');
      opt.value = 'video/webm';
      opt.textContent = 'WebM (Default)';
      formatSelect.appendChild(opt);
      return;
    }
    formats.forEach((f) => {
      const opt = document.createElement('option');
      opt.value = f.mimeType;
      opt.dataset.ext = f.extension;
      opt.textContent = f.label;
      formatSelect.appendChild(opt);
    });
  }

  // ==================== VIDEO LOADING ====================
  function clearResult() {
    if (state.resultUrl) {
      URL.revokeObjectURL(state.resultUrl);
      state.resultUrl = null;
    }
    state.resultBlob = null;
    state.resultMeta = null;
    state.resultSavedToLibrary = false;
    resultVideo.pause();
    resultVideo.removeAttribute('src');
    resultVideo.load();
    resultCard.classList.add('hidden');
  }

  function loadVideoFile(file, options) {
    const opts = options || {};
    if (!file) return;
    const looksLikeVideo =
      (file.type && file.type.startsWith('video/')) ||
      /\.(mp4|webm|mov|mkv|m4v|ogv|ogg|avi)$/i.test(file.name);
    if (!looksLikeVideo) {
      showToast('Please select a valid video file (MP4, WebM, MOV, MKV, etc.).');
      return;
    }

    if (state.exportAbort) {
      state.exportAbort.abort();
      state.exportAbort = null;
    }
    if (state.thumbAbort) {
      state.thumbAbort.abort();
      state.thumbAbort = null;
    }
    clearResult();

    if (state.objectUrl) {
      URL.revokeObjectURL(state.objectUrl);
    }

    if (!opts.isDerivedClip) {
      state.originalFile = file;
    }
    restoreOriginalBtn.classList.toggle('hidden', !state.originalFile || file === state.originalFile);

    state.file = file;
    state.objectUrl = URL.createObjectURL(file);
    state.outputNameManuallyEdited = false;

    dropzone.classList.add('hidden');
    editorLayout.classList.remove('hidden');
    filmstrip.innerHTML = '';

    metaFileName.textContent = file.name;
    metaResolution.textContent = 'Loading…';
    metaDuration.textContent = '--:--';
    metaSize.textContent = YTTime.formatBytes(file.size);

    previewVideo.src = state.objectUrl;
    previewVideo.load();
  }

  previewVideo.addEventListener('loadedmetadata', () => {
    const duration = previewVideo.duration;
    if (!Number.isFinite(duration) || duration <= 0) {
      showToast('Could not read video duration. Try a different file.');
      return;
    }

    state.duration = duration;
    state.startTime = 0;
    state.endTime = duration > 30 ? 30 : duration;

    metaResolution.textContent = `${previewVideo.videoWidth} × ${previewVideo.videoHeight}`;
    metaDuration.textContent = YTTime.formatTime(duration);
    totalDurationLabel.textContent = YTTime.formatTime(duration, { showTenths: true });

    syncInputsFromRange();
    updateTimelineUI();
    updateDefaultOutputName();
    updateEstimate();

    // Generate timeline filmstrip thumbnails asynchronously
    const thumbCtrl = new AbortController();
    state.thumbAbort = thumbCtrl;
    YTTrimmer.generateThumbnails(state.objectUrl, 12, thumbCtrl.signal).then((thumbs) => {
      if (thumbCtrl.signal.aborted || !thumbs.length) return;
      filmstrip.innerHTML = '';
      thumbs.forEach((src) => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        filmstrip.appendChild(img);
      });
    });
  });

  previewVideo.addEventListener('error', () => {
    showToast('Chrome could not decode this video format. Try MP4 (H.264) or WebM.');
  });

  // Dropzone events
  chooseFileBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    videoFileInput.click();
  });
  dropzone.addEventListener('click', () => videoFileInput.click());
  dropzone.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      videoFileInput.click();
    }
  });
  restoreOriginalBtn.addEventListener('click', () => {
    if (state.originalFile) {
      loadVideoFile(state.originalFile, { isDerivedClip: false });
      showToast('Returned to your original uploaded video.');
    }
  });
  changeVideoBtn.addEventListener('click', () => videoFileInput.click());

  videoFileInput.addEventListener('change', () => {
    if (videoFileInput.files && videoFileInput.files[0]) {
      loadVideoFile(videoFileInput.files[0]);
      videoFileInput.value = '';
    }
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dropzone.addEventListener(evt, (ev) => {
      ev.preventDefault();
      dropzone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    dropzone.addEventListener(evt, (ev) => {
      ev.preventDefault();
      dropzone.classList.remove('dragover');
    });
  });
  dropzone.addEventListener('drop', (ev) => {
    const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (file) loadVideoFile(file);
  });

  // ==================== TIMELINE & RANGE SYNC ====================
  function updateDefaultOutputName() {
    if (!state.file || state.outputNameManuallyEdited) return;
    const base = YTTime.sanitizeFilename(YTTime.stripExtension(state.file.name));
    const s = YTTime.formatFilenameStamp(state.startTime);
    const e = YTTime.formatFilenameStamp(state.endTime);
    outputNameInput.value = `${base}_trimmed_${s}_to_${e}`;
  }

  function updateEstimate() {
    const len = Math.max(0, state.endTime - state.startTime);
    const bytes = YTTrimmer.estimateOutputBytes(len, qualitySelect.value, includeAudioCheck.checked);
    estimatedSizeLabel.textContent = `~${YTTime.formatBytes(bytes)}`;
  }

  function syncInputsFromRange() {
    const showTenths = state.duration < 10;
    startTimeInput.value = YTTime.formatTime(state.startTime, { showTenths });
    endTimeInput.value = YTTime.formatTime(state.endTime, { showTenths });
    validateAndRefreshRange();
  }

  function validateAndRefreshRange() {
    const check = YTTime.validateRange(state.startTime, state.endTime, state.duration);
    if (!check.valid) {
      rangeError.textContent = check.error;
      rangeError.classList.remove('hidden');
      exportBtn.disabled = true;
      clipDurationReadout.textContent = '--:--';
      timelineClipSummary.textContent = 'Invalid range';
    } else {
      rangeError.classList.add('hidden');
      exportBtn.disabled = state.isExporting || !state.file;
      const len = state.endTime - state.startTime;
      const lenText = YTTime.formatTime(len, { showTenths: len < 10 });
      clipDurationReadout.textContent = lenText;
      timelineClipSummary.textContent = `Selected: ${lenText}`;
      stageBadge.textContent = `${YTTime.formatTime(state.startTime)} → ${YTTime.formatTime(state.endTime)}`;
      updateDefaultOutputName();
      updateEstimate();
    }
  }

  function updateTimelineUI() {
    if (state.duration <= 0) return;
    const startPct = YTTime.clamp((state.startTime / state.duration) * 100, 0, 100);
    const endPct = YTTime.clamp((state.endTime / state.duration) * 100, startPct, 100);
    const playPct = YTTime.clamp((previewVideo.currentTime / state.duration) * 100, 0, 100);

    maskLeft.style.width = `${startPct}%`;
    maskRight.style.width = `${100 - endPct}%`;
    selectionWindow.style.left = `${startPct}%`;
    selectionWindow.style.width = `${Math.max(0.4, endPct - startPct)}%`;
    playhead.style.left = `${playPct}%`;

    currentTimeLabel.textContent = YTTime.formatTime(previewVideo.currentTime, { showTenths: true });
  }

  function applyTypedRange(options) {
    if (!state.duration) return false;
    const opts = options || {};
    const s = YTTime.parseTime(startTimeInput.value);
    const e = YTTime.parseTime(endTimeInput.value);
    const check = YTTime.validateRange(s, e, state.duration);
    if (!check.valid) {
      rangeError.textContent = check.error;
      rangeError.classList.remove('hidden');
      exportBtn.disabled = true;
      clipDurationReadout.textContent = '--:--';
      timelineClipSummary.textContent = 'Invalid range';
      return false;
    }
    state.startTime = YTTime.clamp(s, 0, state.duration);
    state.endTime = YTTime.clamp(e, 0, state.duration);
    if (opts.seekPreview !== false) {
      previewVideo.currentTime = state.startTime;
    }
    validateAndRefreshRange();
    updateTimelineUI();
    return true;
  }

  startTimeInput.addEventListener('input', () => applyTypedRange({ seekPreview: false }));
  endTimeInput.addEventListener('input', () => applyTypedRange({ seekPreview: false }));
  startTimeInput.addEventListener('change', () => applyTypedRange({ seekPreview: true }));
  endTimeInput.addEventListener('change', () => applyTypedRange({ seekPreview: true }));
  startTimeInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') applyTypedRange({ seekPreview: true });
  });
  endTimeInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') applyTypedRange({ seekPreview: true });
  });

  outputNameInput.addEventListener('input', () => {
    state.outputNameManuallyEdited = outputNameInput.value.trim().length > 0;
  });
  qualitySelect.addEventListener('change', updateEstimate);
  includeAudioCheck.addEventListener('change', updateEstimate);

  setStartCurrentBtn.addEventListener('click', () => {
    if (!state.duration) return;
    state.startTime = YTTime.clamp(previewVideo.currentTime, 0, Math.max(0, state.endTime - 0.25));
    syncInputsFromRange();
    updateTimelineUI();
  });

  setEndCurrentBtn.addEventListener('click', () => {
    if (!state.duration) return;
    state.endTime = YTTime.clamp(previewVideo.currentTime, Math.min(state.duration, state.startTime + 0.25), state.duration);
    syncInputsFromRange();
    updateTimelineUI();
  });

  document.querySelectorAll('.preset-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.duration) return;
      const preset = btn.dataset.preset;
      if (preset === 'full') {
        state.startTime = 0;
        state.endTime = state.duration;
      } else {
        const secs = Number(preset);
        state.endTime = Math.min(state.duration, state.startTime + secs);
        if (state.endTime - state.startTime < 0.25) {
          state.startTime = Math.max(0, state.duration - secs);
          state.endTime = state.duration;
        }
      }
      previewVideo.currentTime = state.startTime;
      syncInputsFromRange();
      updateTimelineUI();
    });
  });

  // Pointer dragging on timeline handles & track
  function getTimeFromPointerEvent(ev) {
    const rect = timelineTrack.getBoundingClientRect();
    const ratio = YTTime.clamp((ev.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    return ratio * state.duration;
  }

  handleStart.addEventListener('pointerdown', (ev) => {
    ev.stopPropagation();
    state.dragging = 'start';
    handleStart.setPointerCapture(ev.pointerId);
  });
  handleEnd.addEventListener('pointerdown', (ev) => {
    ev.stopPropagation();
    state.dragging = 'end';
    handleEnd.setPointerCapture(ev.pointerId);
  });
  timelineTrack.addEventListener('pointerdown', (ev) => {
    if (!state.duration) return;
    state.dragging = 'seek';
    timelineTrack.setPointerCapture(ev.pointerId);
    previewVideo.currentTime = getTimeFromPointerEvent(ev);
    updateTimelineUI();
  });

  window.addEventListener('pointermove', (ev) => {
    if (!state.dragging || !state.duration) return;
    const t = getTimeFromPointerEvent(ev);
    if (state.dragging === 'start') {
      state.startTime = YTTime.clamp(t, 0, Math.max(0, state.endTime - 0.25));
      previewVideo.currentTime = state.startTime;
      syncInputsFromRange();
    } else if (state.dragging === 'end') {
      state.endTime = YTTime.clamp(t, Math.min(state.duration, state.startTime + 0.25), state.duration);
      previewVideo.currentTime = state.endTime;
      syncInputsFromRange();
    } else if (state.dragging === 'seek') {
      previewVideo.currentTime = t;
    }
    updateTimelineUI();
  });

  window.addEventListener('pointerup', () => {
    state.dragging = null;
  });

  timelineTrack.addEventListener('pointermove', (ev) => {
    if (!state.duration) return;
    const rect = timelineTrack.getBoundingClientRect();
    const x = YTTime.clamp(ev.clientX - rect.left, 0, rect.width);
    const t = (x / Math.max(1, rect.width)) * state.duration;
    hoverTooltip.textContent = YTTime.formatTime(t);
    hoverTooltip.style.left = `${x}px`;
    hoverTooltip.classList.remove('hidden');
  });
  timelineTrack.addEventListener('pointerleave', () => {
    hoverTooltip.classList.add('hidden');
  });

  // Keyboard accessibility on handles
  [
    { el: handleStart, which: 'start' },
    { el: handleEnd, which: 'end' }
  ].forEach(({ el, which }) => {
    el.addEventListener('keydown', (ev) => {
      if (!state.duration) return;
      const step = ev.shiftKey ? 5 : 0.5;
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        ev.preventDefault();
        const delta = ev.key === 'ArrowRight' ? step : -step;
        if (which === 'start') {
          state.startTime = YTTime.clamp(state.startTime + delta, 0, Math.max(0, state.endTime - 0.25));
          previewVideo.currentTime = state.startTime;
        } else {
          state.endTime = YTTime.clamp(state.endTime + delta, Math.min(state.duration, state.startTime + 0.25), state.duration);
          previewVideo.currentTime = state.endTime;
        }
        syncInputsFromRange();
        updateTimelineUI();
      }
    });
  });

  // ==================== VIDEO PLAYBACK CONTROLS ====================
  function togglePlayPause() {
    if (!state.duration) return;
    if (previewVideo.paused) {
      if (
        previewVideo.currentTime < state.startTime ||
        previewVideo.currentTime >= state.endTime - 0.05
      ) {
        previewVideo.currentTime = state.startTime;
      }
      previewVideo.play().catch(() => {});
    } else {
      previewVideo.pause();
    }
  }

  playPauseBtn.addEventListener('click', togglePlayPause);
  previewVideo.addEventListener('click', togglePlayPause);
  previewVideo.addEventListener('play', () => {
    playIcon.classList.add('hidden');
    pauseIcon.classList.remove('hidden');
  });
  previewVideo.addEventListener('pause', () => {
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
  });

  previewVideo.addEventListener('timeupdate', () => {
    if (!state.duration) return;
    if (!previewVideo.paused && previewVideo.currentTime >= state.endTime - 0.05) {
      if (state.loopSelection) {
        previewVideo.currentTime = state.startTime;
        previewVideo.play().catch(() => {});
      } else {
        previewVideo.pause();
        previewVideo.currentTime = state.endTime;
      }
    }
    updateTimelineUI();
  });

  jumpStartBtn.addEventListener('click', () => {
    if (!state.duration) return;
    previewVideo.currentTime = state.startTime;
    updateTimelineUI();
  });
  jumpEndBtn.addEventListener('click', () => {
    if (!state.duration) return;
    previewVideo.currentTime = state.endTime;
    updateTimelineUI();
  });
  loopToggleBtn.addEventListener('click', () => {
    state.loopSelection = !state.loopSelection;
    loopToggleBtn.setAttribute('aria-pressed', String(state.loopSelection));
    showToast(state.loopSelection ? 'Loop selection enabled' : 'Loop selection disabled');
  });
  muteToggleBtn.addEventListener('click', () => {
    previewVideo.muted = !previewVideo.muted;
    volOnIcon.classList.toggle('hidden', previewVideo.muted);
    volOffIcon.classList.toggle('hidden', !previewVideo.muted);
  });

  // Global keyboard shortcuts when in Upload Editor
  document.addEventListener('keydown', (ev) => {
    if (state.mode !== 'upload' || !state.duration) return;
    const tag = (ev.target && ev.target.tagName) || '';
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

    if (ev.code === 'Space') {
      ev.preventDefault();
      togglePlayPause();
    } else if (ev.key === 'i' || ev.key === 'I') {
      setStartCurrentBtn.click();
      showToast(`Start set to ${YTTime.formatTime(state.startTime)}`);
    } else if (ev.key === 'o' || ev.key === 'O') {
      setEndCurrentBtn.click();
      showToast(`End set to ${YTTime.formatTime(state.endTime)}`);
    } else if (ev.key === 'l' || ev.key === 'L') {
      loopToggleBtn.click();
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      previewVideo.currentTime = Math.max(0, previewVideo.currentTime - (ev.shiftKey ? 5 : 1));
      updateTimelineUI();
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      previewVideo.currentTime = Math.min(state.duration, previewVideo.currentTime + (ev.shiftKey ? 5 : 1));
      updateTimelineUI();
    }
  });

  // ==================== EXPORT / TRIM ====================
  function triggerDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  exportBtn.addEventListener('click', async () => {
    if (!state.objectUrl || state.isExporting) return;

    // Always re-parse the currently typed start/end inputs before trimming
    if (!applyTypedRange({ seekPreview: false })) {
      return;
    }

    const check = YTTime.validateRange(state.startTime, state.endTime, state.duration);
    if (!check.valid) {
      rangeError.textContent = check.error;
      rangeError.classList.remove('hidden');
      return;
    }

    previewVideo.pause();
    clearResult();

    state.isExporting = true;
    const abortCtrl = new AbortController();
    state.exportAbort = abortCtrl;
    exportBtn.disabled = true;
    progressCard.classList.remove('hidden');
    progressPercent.textContent = '0%';
    progressFill.style.width = '0%';
    const clipLen = state.endTime - state.startTime;
    progressTimeText.textContent = `00:00 / ${YTTime.formatTime(clipLen)}`;
    progressEtaText.textContent = `ETA ${YTTime.formatTime(clipLen)}`;

    try {
      const result = await YTTrimmer.trimVideo({
        objectUrl: state.objectUrl,
        startTime: state.startTime,
        endTime: state.endTime,
        mimeType: formatSelect.value,
        quality: qualitySelect.value,
        includeAudio: includeAudioCheck.checked,
        muteMonitor: muteMonitorCheck.checked,
        signal: abortCtrl.signal,
        onProgress: ({ progress, elapsed, remaining }) => {
          const pct = Math.round(progress * 100);
          progressPercent.textContent = `${pct}%`;
          progressFill.style.width = `${pct}%`;
          progressTimeText.textContent = `${YTTime.formatTime(elapsed)} / ${YTTime.formatTime(clipLen)}`;
          progressEtaText.textContent = `ETA ${YTTime.formatTime(remaining)}`;
        }
      });

      const rawName = outputNameInput.value.trim() || `${YTTime.stripExtension(state.file.name)}_trimmed`;
      const baseName = YTTime.sanitizeFilename(YTTime.stripExtension(rawName));
      const finalFilename = `${baseName}.${result.extension}`;

      state.resultBlob = result.blob;
      state.resultMeta = {
        name: finalFilename,
        start: state.startTime,
        end: state.endTime,
        duration: result.duration,
        width: result.width,
        height: result.height,
        ext: result.extension
      };
      state.resultSavedToLibrary = false;
      state.resultUrl = URL.createObjectURL(result.blob);
      state.resultFilename = finalFilename;

      resultTitle.textContent = finalFilename;
      resultStats.innerHTML = '';
      [
        YTTime.formatTime(result.duration, { showTenths: true }),
        YTTime.formatBytes(result.blob.size),
        `${result.width}×${result.height}`,
        result.extension.toUpperCase()
      ].forEach((text) => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = text;
        resultStats.appendChild(chip);
      });

      resultVideo.src = state.resultUrl;
      resultVideo.load();
      resultCard.classList.remove('hidden');
      resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });

      if (autoDownloadCheck.checked) {
        triggerDownload(state.resultUrl, state.resultFilename);
        await saveCurrentResultToDownloadsLibrary();
        showToast('Trim complete — saved to Downloads tab & download started!');
      } else {
        showToast('Trim complete! Preview your clip below, modify, or click Download.');
      }

      saveHistory({
        name: finalFilename,
        start: state.startTime,
        end: state.endTime,
        ext: result.extension,
        sizeLabel: YTTime.formatBytes(result.blob.size),
        mode: 'upload',
        createdAt: Date.now()
      });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        showToast('Trim cancelled.');
      } else {
        showToast(err && err.message ? err.message : 'Failed to trim video.');
      }
    } finally {
      state.isExporting = false;
      state.exportAbort = null;
      progressCard.classList.add('hidden');
      validateAndRefreshRange();
    }
  });

  cancelExportBtn.addEventListener('click', () => {
    if (state.exportAbort) state.exportAbort.abort();
  });

  async function saveCurrentResultToDownloadsLibrary() {
    if (!state.resultBlob || !state.resultMeta || state.resultSavedToLibrary) return;
    if (!globalThis.YTDownloadsDB) return;
    state.resultSavedToLibrary = true;
    try {
      await YTDownloadsDB.saveClip({
        ...state.resultMeta,
        blob: state.resultBlob
      });
      await updateDownloadsBadge();
    } catch (_) {
      state.resultSavedToLibrary = false;
    }
  }

  async function handleDownloadResult() {
    if (state.resultUrl && state.resultFilename) {
      triggerDownload(state.resultUrl, state.resultFilename);
      await saveCurrentResultToDownloadsLibrary();
      showToast('Downloading clip — also saved in your Downloads tab!');
    }
  }

  downloadResultBtn.addEventListener('click', handleDownloadResult);
  downloadResultIconBtn.addEventListener('click', handleDownloadResult);

  trimAnotherBtn.addEventListener('click', () => {
    startTimeInput.focus();
    startTimeInput.select();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Adjust Start or End time, then click Trim Video again.');
  });

  useResultForEditBtn.addEventListener('click', () => {
    if (!state.resultBlob || !state.resultFilename) return;
    const derivedFile = new File([state.resultBlob], state.resultFilename, {
      type: state.resultBlob.type || 'video/webm'
    });
    loadVideoFile(derivedFile, { isDerivedClip: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Trimmed clip loaded for further trimming!');
  });

  // ==================== YOUTUBE LINK CLIPPER MODE ====================
  function refreshYouTubeOutputs() {
    if (!state.ytVideoId) {
      ytShareLinkOut.value = '';
      ytEmbedUrlOut.value = '';
      ytIframeCodeOut.value = '';
      return;
    }

    const s = YTTime.parseTime(ytStartInput.value);
    const e = YTTime.parseTime(ytEndInput.value);
    const maxDur = state.ytDuration > 0 ? state.ytDuration : Infinity;
    const check = YTTime.validateRange(s, e, maxDur);

    if (!check.valid) {
      ytRangeError.textContent = check.error;
      ytRangeError.classList.remove('hidden');
      ytClipDuration.textContent = '--:--';
      return null;
    }

    ytRangeError.classList.add('hidden');
    ytClipDuration.textContent = YTTime.formatTime(e - s);

    const shareUrl = YTTime.buildYouTubeWatchUrl(state.ytVideoId, s);
    const embedUrl = YTTime.buildYouTubeEmbedUrl(state.ytVideoId, s, e);
    const iframeCode = `<iframe width="560" height="315" src="${embedUrl}" title="YouTube clip" frameborder="0" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;

    ytShareLinkOut.value = shareUrl;
    ytEmbedUrlOut.value = embedUrl;
    ytIframeCodeOut.value = iframeCode;
    ytOpenOriginalLink.href = shareUrl;
    ytWatchAtStartBtn.href = shareUrl;
    ytRangeBadge.textContent = `${YTTime.formatTime(s)} → ${YTTime.formatTime(e)}`;
    return { start: s, end: e, embedUrl, shareUrl };
  }

  function loadYouTubeVideo(videoId, opts) {
    const options = opts || {};
    state.ytVideoId = videoId;
    state.ytTitle = options.title || `YouTube Video (${videoId})`;
    state.ytDuration = Number(options.duration) || 0;

    const start = Math.max(0, Number(options.start) || 0);
    const end =
      options.end !== undefined && Number(options.end) > start
        ? Number(options.end)
        : state.ytDuration > start + 1
          ? Math.min(state.ytDuration, start + 30)
          : start + 30;

    ytClipUrlInput.value = YTTime.buildYouTubeWatchUrl(videoId, 0);
    ytLoadedTitle.textContent = state.ytTitle;
    ytStageThumb.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    ytStartInput.value = YTTime.formatTime(start);
    ytEndInput.value = YTTime.formatTime(end);

    ytEmptyState.classList.add('hidden');
    ytPlayerWrap.classList.remove('hidden');

    refreshYouTubeOutputs();
  }

  loadYtBtn.addEventListener('click', () => {
    const raw = ytClipUrlInput.value.trim();
    const id = YTTime.extractYouTubeId(raw);
    if (!id) {
      ytClipUrlError.textContent = 'Enter a valid YouTube URL (watch, youtu.be, shorts, embed) or 11-char ID.';
      ytClipUrlError.classList.remove('hidden');
      return;
    }
    ytClipUrlError.classList.add('hidden');
    const start = YTTime.extractYouTubeStart(raw);
    state.ytTabId = null;
    ytTabControlCard.classList.add('hidden');
    ytPullStartBtn.classList.add('hidden');
    ytPullEndBtn.classList.add('hidden');
    loadYouTubeVideo(id, { start });
  });

  ytClipUrlInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') loadYtBtn.click();
  });

  ytStartInput.addEventListener('input', refreshYouTubeOutputs);
  ytEndInput.addEventListener('input', refreshYouTubeOutputs);

  ytPreviewRangeBtn.addEventListener('click', () => {
    const outputs = refreshYouTubeOutputs();
    if (!outputs) return;
    chrome.tabs.create({ url: outputs.shareUrl });
    showToast('Opened clip at start time on YouTube');
  });

  document.querySelectorAll('.yt-preset-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const start = YTTime.parseTime(ytStartInput.value) || 0;
      const delta = Number(btn.dataset.preset) || 30;
      const nextEnd = state.ytDuration > 0 ? Math.min(state.ytDuration, start + delta) : start + delta;
      ytEndInput.value = YTTime.formatTime(nextEnd);
      refreshYouTubeOutputs();
    });
  });

  async function sendTabControl(payload) {
    if (!state.ytTabId) return;
    try {
      const resp = await chrome.tabs.sendMessage(state.ytTabId, payload);
      return resp;
    } catch (_) {
      showToast('Could not reach that YouTube tab. Refresh the YouTube page and try again.');
      return null;
    }
  }

  ytPullStartBtn.addEventListener('click', async () => {
    const resp = await sendTabControl({ type: 'YT_TRIMMER_GET_INFO' });
    if (resp && resp.ok) {
      ytStartInput.value = YTTime.formatTime(resp.currentTime || 0);
      refreshYouTubeOutputs();
    }
  });
  ytPullEndBtn.addEventListener('click', async () => {
    const resp = await sendTabControl({ type: 'YT_TRIMMER_GET_INFO' });
    if (resp && resp.ok) {
      ytEndInput.value = YTTime.formatTime(resp.currentTime || 0);
      refreshYouTubeOutputs();
    }
  });

  ytTabPlayOnceBtn.addEventListener('click', async () => {
    const outputs = refreshYouTubeOutputs();
    if (!outputs) return;
    const resp = await sendTabControl({
      type: 'YT_TRIMMER_PLAY_RANGE',
      start: outputs.start,
      end: outputs.end,
      loop: false
    });
    if (resp && resp.ok) showToast('Playing selected range on YouTube tab');
  });

  ytTabLoopBtn.addEventListener('click', async () => {
    const outputs = refreshYouTubeOutputs();
    if (!outputs) return;
    const resp = await sendTabControl({
      type: 'YT_TRIMMER_PLAY_RANGE',
      start: outputs.start,
      end: outputs.end,
      loop: true
    });
    if (resp && resp.ok) showToast('Looping selected range on YouTube tab');
  });

  ytTabJumpBtn.addEventListener('click', async () => {
    const outputs = refreshYouTubeOutputs();
    if (!outputs) return;
    await sendTabControl({ type: 'YT_TRIMMER_JUMP', time: outputs.start, play: true });
    showToast(`Jumped YouTube tab to ${YTTime.formatTime(outputs.start)}`);
  });

  ytTabStopBtn.addEventListener('click', async () => {
    await sendTabControl({ type: 'YT_TRIMMER_STOP_RANGE' });
    showToast('Stopped range loop');
  });

  function copyField(inputEl, label) {
    if (!inputEl.value) return;
    navigator.clipboard.writeText(inputEl.value).then(
      () => showToast(`${label} copied to clipboard!`),
      () => {
        inputEl.select();
        document.execCommand('copy');
        showToast(`${label} copied!`);
      }
    );
  }

  copyShareLinkBtn.addEventListener('click', () => copyField(ytShareLinkOut, 'Timestamp link'));
  copyEmbedUrlBtn.addEventListener('click', () => copyField(ytEmbedUrlOut, 'Embed URL'));
  copyIframeBtn.addEventListener('click', () => copyField(ytIframeCodeOut, 'HTML embed snippet'));

  saveYtClipBtn.addEventListener('click', () => {
    const outputs = refreshYouTubeOutputs();
    if (!outputs || !state.ytVideoId) return;
    saveHistory({
      name: state.ytTitle || `YouTube (${state.ytVideoId})`,
      start: outputs.start,
      end: outputs.end,
      videoId: state.ytVideoId,
      mode: 'youtube',
      createdAt: Date.now()
    });
    showToast('Clip saved to history!');
  });

  // ==================== DOWNLOADS LIBRARY ====================
  const VIDEO_FILE_RE = /\.(mp4|webm|mov|mkv|m4v|ogv|ogg|avi|flv|wmv)$/i;

  function formatRelativeDate(ts) {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      return d.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_) {
      return '';
    }
  }

  function extractBasename(filepath) {
    const parts = String(filepath || '').split(/[\\/]/);
    return parts[parts.length - 1] || filepath || 'video';
  }

  async function updateDownloadsBadge() {
    if (!globalThis.YTDownloadsDB) return;
    try {
      const stats = await YTDownloadsDB.getStats();
      if (stats.count > 0) {
        downloadsCountBadge.textContent = String(stats.count);
        downloadsCountBadge.classList.remove('hidden');
      } else {
        downloadsCountBadge.classList.add('hidden');
      }
    } catch (_) {}
  }

  function closeVideoModal() {
    videoModal.classList.add('hidden');
    modalVideoPlayer.pause();
    modalVideoPlayer.removeAttribute('src');
    modalVideoPlayer.load();
    if (state.modalObjectUrl) {
      URL.revokeObjectURL(state.modalObjectUrl);
      state.modalObjectUrl = null;
    }
    state.modalClipRecord = null;
  }

  async function openClipInModal(clipId) {
    try {
      const record = await YTDownloadsDB.getClip(clipId);
      if (!record || !record.blob) {
        showToast('Could not load that saved video.');
        return;
      }
      closeVideoModal();
      state.modalClipRecord = record;
      state.modalObjectUrl = URL.createObjectURL(record.blob);

      modalVideoTitle.textContent = record.name;
      const metaParts = [
        `${YTTime.formatTime(record.start)} → ${YTTime.formatTime(record.end)}`,
        YTTime.formatBytes(record.size || record.blob.size)
      ];
      if (record.width && record.height) metaParts.push(`${record.width}×${record.height}`);
      if (record.ext) metaParts.push(record.ext.toUpperCase());
      modalVideoMeta.textContent = metaParts.join(' • ');

      modalVideoPlayer.src = state.modalObjectUrl;
      videoModal.classList.remove('hidden');
      modalVideoPlayer.play().catch(() => {});
    } catch (_) {
      showToast('Failed to open video preview.');
    }
  }

  closeVideoModalBtn.addEventListener('click', closeVideoModal);
  videoModal.addEventListener('click', (ev) => {
    if (ev.target === videoModal) closeVideoModal();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !videoModal.classList.contains('hidden')) {
      closeVideoModal();
    }
  });

  modalDownloadBtn.addEventListener('click', () => {
    if (!state.modalObjectUrl || !state.modalClipRecord) return;
    triggerDownload(state.modalObjectUrl, state.modalClipRecord.name);
    showToast('Downloading video again…');
  });

  modalTrimFurtherBtn.addEventListener('click', () => {
    if (!state.modalClipRecord || !state.modalClipRecord.blob) return;
    const file = new File([state.modalClipRecord.blob], state.modalClipRecord.name, {
      type: state.modalClipRecord.mimeType || state.modalClipRecord.blob.type || 'video/webm'
    });
    closeVideoModal();
    setMode('upload');
    loadVideoFile(file, { isDerivedClip: false });
    showToast('Loaded saved clip into Trimmer Studio!');
  });

  function renderSavedDownloads() {
    const query = downloadsSearchInput.value.trim().toLowerCase();
    const filtered = state.savedClips.filter((c) => {
      if (!query) return true;
      return String(c.name || '').toLowerCase().includes(query);
    });

    const totalBytes = state.savedClips.reduce((acc, c) => acc + (c.size || 0), 0);
    savedLibraryStats.textContent = `${state.savedClips.length} ${state.savedClips.length === 1 ? 'video' : 'videos'} • ${YTTime.formatBytes(totalBytes)}`;
    clearSavedDownloadsBtn.disabled = state.savedClips.length === 0;

    savedDownloadsGrid.innerHTML = '';
    if (filtered.length === 0) {
      savedDownloadsEmpty.classList.remove('hidden');
      return;
    }
    savedDownloadsEmpty.classList.add('hidden');

    filtered.forEach((clip) => {
      const card = document.createElement('article');
      card.className = 'dl-card';

      const thumbBtn = document.createElement('button');
      thumbBtn.className = 'dl-thumb-btn';
      thumbBtn.type = 'button';
      thumbBtn.setAttribute('aria-label', `Play ${clip.name}`);
      if (clip.thumbnail) {
        const img = document.createElement('img');
        img.src = clip.thumbnail;
        img.alt = clip.name;
        thumbBtn.appendChild(img);
      } else {
        const fb = document.createElement('div');
        fb.className = 'dl-thumb-fallback';
        fb.textContent = (clip.ext || 'VIDEO').toUpperCase();
        thumbBtn.appendChild(fb);
      }
      const overlay = document.createElement('div');
      overlay.className = 'dl-play-overlay';
      const circle = document.createElement('span');
      circle.className = 'dl-play-circle';
      circle.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><polygon points="8 5 19 12 8 19 8 5"></polygon></svg>';
      overlay.appendChild(circle);
      thumbBtn.appendChild(overlay);

      const durPill = document.createElement('span');
      durPill.className = 'dl-duration-pill';
      durPill.textContent = YTTime.formatTime(clip.duration || Math.max(0, clip.end - clip.start));
      thumbBtn.appendChild(durPill);
      thumbBtn.addEventListener('click', () => openClipInModal(clip.id));

      const body = document.createElement('div');
      body.className = 'dl-body';

      const title = document.createElement('div');
      title.className = 'dl-title';
      title.textContent = clip.name;
      title.title = clip.name;

      const meta = document.createElement('div');
      meta.className = 'dl-meta';
      const range = `${YTTime.formatTime(clip.start)} → ${YTTime.formatTime(clip.end)}`;
      meta.textContent = `${range} • ${YTTime.formatBytes(clip.size)} • ${formatRelativeDate(clip.createdAt)}`;

      const actions = document.createElement('div');
      actions.className = 'dl-actions';

      const playBtn = document.createElement('button');
      playBtn.className = 'btn btn-primary btn-sm';
      playBtn.type = 'button';
      playBtn.textContent = 'Watch';
      playBtn.addEventListener('click', () => openClipInModal(clip.id));

      const dlBtn = document.createElement('button');
      dlBtn.className = 'btn btn-secondary btn-sm';
      dlBtn.type = 'button';
      dlBtn.textContent = 'Download';
      dlBtn.addEventListener('click', async () => {
        const record = await YTDownloadsDB.getClip(clip.id);
        if (!record || !record.blob) {
          showToast('Saved video not found.');
          return;
        }
        const url = URL.createObjectURL(record.blob);
        triggerDownload(url, record.name);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        showToast('Downloading saved video…');
      });

      const trimBtn = document.createElement('button');
      trimBtn.className = 'btn btn-ghost btn-sm';
      trimBtn.type = 'button';
      trimBtn.textContent = 'Trim';
      trimBtn.addEventListener('click', async () => {
        const record = await YTDownloadsDB.getClip(clip.id);
        if (!record || !record.blob) {
          showToast('Saved video not found.');
          return;
        }
        const file = new File([record.blob], record.name, {
          type: record.mimeType || record.blob.type || 'video/webm'
        });
        setMode('upload');
        loadVideoFile(file, { isDerivedClip: false });
        showToast('Loaded saved clip for trimming!');
      });

      const delBtn = document.createElement('button');
      delBtn.className = 'icon-btn dl-del-btn';
      delBtn.type = 'button';
      delBtn.title = 'Delete from Downloads library';
      delBtn.setAttribute('aria-label', `Delete ${clip.name}`);
      delBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>';
      delBtn.addEventListener('click', async () => {
        await YTDownloadsDB.deleteClip(clip.id);
        showToast('Removed from saved downloads.');
        await refreshDownloadsLibrary();
      });

      actions.appendChild(playBtn);
      actions.appendChild(dlBtn);
      actions.appendChild(trimBtn);
      actions.appendChild(delBtn);

      body.appendChild(title);
      body.appendChild(meta);
      body.appendChild(actions);

      card.appendChild(thumbBtn);
      card.appendChild(body);
      savedDownloadsGrid.appendChild(card);
    });
  }

  function renderChromeDownloads() {
    const query = downloadsSearchInput.value.trim().toLowerCase();
    const filtered = state.chromeVideoDownloads.filter((item) => {
      if (!query) return true;
      const base = extractBasename(item.filename).toLowerCase();
      return base.includes(query);
    });

    chromeDownloadsCount.textContent = `${state.chromeVideoDownloads.length} ${state.chromeVideoDownloads.length === 1 ? 'file' : 'files'}`;
    chromeDownloadsList.innerHTML = '';

    if (filtered.length === 0) {
      chromeDownloadsEmpty.classList.remove('hidden');
      return;
    }
    chromeDownloadsEmpty.classList.add('hidden');

    filtered.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'chrome-dl-row';

      const info = document.createElement('div');
      info.className = 'chrome-dl-info';

      const name = document.createElement('div');
      name.className = 'chrome-dl-name';
      name.textContent = extractBasename(item.filename);
      name.title = item.filename || '';

      const sub = document.createElement('div');
      sub.className = 'chrome-dl-sub';
      const bytes = item.fileSize > 0 ? item.fileSize : item.bytesReceived;
      const sizeStr = bytes > 0 ? YTTime.formatBytes(bytes) : 'Unknown size';
      const dateStr = item.endTime || item.startTime ? formatRelativeDate(item.endTime || item.startTime) : '';
      sub.textContent = dateStr ? `${sizeStr} • ${dateStr}` : sizeStr;

      info.appendChild(name);
      info.appendChild(sub);

      const actions = document.createElement('div');
      actions.className = 'chrome-dl-actions';

      const status = document.createElement('span');
      const isMissing = item.exists === false;
      const isComplete = item.state === 'complete' && !isMissing;
      status.className = `dl-status-pill ${isComplete ? 'complete' : isMissing ? 'missing' : ''}`;
      status.textContent = isMissing ? 'Moved/Deleted' : (item.state || 'unknown');
      actions.appendChild(status);

      if (isComplete && chrome.downloads) {
        const openBtn = document.createElement('button');
        openBtn.className = 'btn btn-secondary btn-sm';
        openBtn.type = 'button';
        openBtn.textContent = 'Play';
        openBtn.addEventListener('click', () => {
          chrome.downloads.open(item.id);
        });

        const folderBtn = document.createElement('button');
        folderBtn.className = 'btn btn-ghost btn-sm';
        folderBtn.type = 'button';
        folderBtn.textContent = 'Folder';
        folderBtn.addEventListener('click', () => {
          chrome.downloads.show(item.id);
        });

        actions.appendChild(openBtn);
        actions.appendChild(folderBtn);
      }

      row.appendChild(info);
      row.appendChild(actions);
      chromeDownloadsList.appendChild(row);
    });
  }

  function loadChromeVideoDownloads() {
    return new Promise((resolve) => {
      if (!chrome || !chrome.downloads || !chrome.downloads.search) {
        state.chromeVideoDownloads = [];
        resolve();
        return;
      }
      chrome.downloads.search({ limit: 100, orderBy: ['-startTime'] }, (items) => {
        if (chrome.runtime && chrome.runtime.lastError) {
          state.chromeVideoDownloads = [];
          resolve();
          return;
        }
        state.chromeVideoDownloads = (items || []).filter((it) => {
          const isVideoMime = it.mime && it.mime.startsWith('video/');
          const isVideoExt = it.filename && VIDEO_FILE_RE.test(it.filename);
          return Boolean(isVideoMime || isVideoExt);
        });
        resolve();
      });
    });
  }

  async function refreshDownloadsLibrary() {
    try {
      if (globalThis.YTDownloadsDB) {
        state.savedClips = await YTDownloadsDB.getAllClips();
      }
    } catch (_) {
      state.savedClips = [];
    }
    await loadChromeVideoDownloads();
    renderSavedDownloads();
    renderChromeDownloads();
    await updateDownloadsBadge();
  }

  downloadsSearchInput.addEventListener('input', () => {
    renderSavedDownloads();
    renderChromeDownloads();
  });

  refreshDownloadsBtn.addEventListener('click', async () => {
    await refreshDownloadsLibrary();
    showToast('Downloads list refreshed.');
  });

  clearSavedDownloadsBtn.addEventListener('click', async () => {
    if (!state.savedClips.length) return;
    const confirmed = window.confirm(
      'Remove all saved trimmed videos from YT Trimmer? (Files already downloaded to your computer will not be deleted.)'
    );
    if (!confirmed) return;
    await YTDownloadsDB.clearAll();
    showToast('Cleared saved videos from YT Trimmer.');
    await refreshDownloadsLibrary();
  });

  // ==================== INITIALIZATION ====================
  populateFormatOptions();
  updateDownloadsBadge();

  const params = new URLSearchParams(window.location.search);
  const initialMode = params.get('mode');
  const videoIdParam = params.get('v');
  if (initialMode === 'downloads') {
    setMode('downloads');
  } else if (initialMode === 'youtube' || videoIdParam) {
    setMode('youtube');
    const tabIdNum = Number(params.get('tabId'));
    if (Number.isInteger(tabIdNum) && tabIdNum > 0) {
      state.ytTabId = tabIdNum;
      ytTabControlCard.classList.remove('hidden');
      ytPullStartBtn.classList.remove('hidden');
      ytPullEndBtn.classList.remove('hidden');
    }
    if (videoIdParam && YTTime.extractYouTubeId(videoIdParam)) {
      loadYouTubeVideo(videoIdParam, {
        title: params.get('title') || undefined,
        start: Number(params.get('start')) || 0,
        end: params.has('end') ? Number(params.get('end')) : undefined,
        duration: Number(params.get('duration')) || 0
      });
    }
  }
})();
