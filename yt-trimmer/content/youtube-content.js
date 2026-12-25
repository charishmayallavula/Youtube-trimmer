/**
 * YT Trimmer content script for YouTube tabs.
 * Reads playback state and optionally loops/plays a user-selected [start, end] range.
 */
(function () {
  'use strict';

  if (window.__YT_TRIMMER_CONTENT_LOADED__) return;
  window.__YT_TRIMMER_CONTENT_LOADED__ = true;

  let activeRange = null; // { start, end, loop }
  let rangeTimer = null;

  function getVideoElement() {
    return document.querySelector('video.html5-main-video') || document.querySelector('video');
  }

  function getVideoTitle() {
    const titleEl =
      document.querySelector('h1.ytd-watch-metadata yt-formatted-string') ||
      document.querySelector('h1.title yt-formatted-string') ||
      document.querySelector('meta[name="title"]');
    if (titleEl) {
      return (titleEl.textContent || titleEl.getAttribute('content') || '').trim();
    }
    return document.title.replace(/\s*-\s*YouTube$/i, '').trim();
  }

  function stopRangeLoop() {
    activeRange = null;
    if (rangeTimer) {
      clearInterval(rangeTimer);
      rangeTimer = null;
    }
  }

  function startRangePlayback(start, end, loop) {
    stopRangeLoop();
    const video = getVideoElement();
    if (!video) return { ok: false, error: 'No video player found on this page.' };

    const safeStart = Math.max(0, Number(start) || 0);
    const safeEnd =
      Number.isFinite(video.duration) && video.duration > 0
        ? Math.min(video.duration, Number(end) || video.duration)
        : Number(end) || 0;

    if (safeEnd <= safeStart) {
      return { ok: false, error: 'End time must be greater than start time.' };
    }

    activeRange = { start: safeStart, end: safeEnd, loop: Boolean(loop) };
    video.currentTime = safeStart;
    video.play().catch(() => {});

    rangeTimer = setInterval(() => {
      const v = getVideoElement();
      if (!v || !activeRange) {
        stopRangeLoop();
        return;
      }
      if (v.currentTime >= activeRange.end - 0.08) {
        if (activeRange.loop) {
          v.currentTime = activeRange.start;
          v.play().catch(() => {});
        } else {
          v.pause();
          v.currentTime = activeRange.end;
          stopRangeLoop();
        }
      }
    }, 100);

    return { ok: true, range: activeRange };
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return false;

    if (msg.type === 'YT_TRIMMER_GET_INFO') {
      const video = getVideoElement();
      sendResponse({
        ok: true,
        url: window.location.href,
        title: getVideoTitle(),
        currentTime: video ? video.currentTime : 0,
        duration: video && Number.isFinite(video.duration) ? video.duration : 0,
        paused: video ? video.paused : true,
        hasVideo: Boolean(video),
        activeRange
      });
      return true;
    }

    if (msg.type === 'YT_TRIMMER_JUMP') {
      const video = getVideoElement();
      if (!video) {
        sendResponse({ ok: false, error: 'No video player found.' });
        return true;
      }
      video.currentTime = Math.max(0, Number(msg.time) || 0);
      if (msg.play) video.play().catch(() => {});
      sendResponse({ ok: true, currentTime: video.currentTime });
      return true;
    }

    if (msg.type === 'YT_TRIMMER_PLAY_RANGE') {
      sendResponse(startRangePlayback(msg.start, msg.end, msg.loop));
      return true;
    }

    if (msg.type === 'YT_TRIMMER_STOP_RANGE') {
      stopRangeLoop();
      sendResponse({ ok: true });
      return true;
    }

    return false;
  });
})();
