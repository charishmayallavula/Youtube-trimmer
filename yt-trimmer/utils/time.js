/**
 * Time formatting, parsing, validation, and YouTube URL helpers.
 * Works as a plain script (global `YTTime`) with no external dependencies.
 */
(function (global) {
  'use strict';

  function clamp(value, min, max) {
    if (!Number.isFinite(value)) return min;
    return Math.min(Math.max(value, min), max);
  }

  /**
   * Format seconds to HH:MM:SS or MM:SS (optionally with tenths).
   */
  function formatTime(seconds, options) {
    const opts = options || {};
    const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    const totalMs = Math.round(safe * 1000);
    const hrs = Math.floor(totalMs / 3600000);
    const mins = Math.floor((totalMs % 3600000) / 60000);
    const secs = Math.floor((totalMs % 60000) / 1000);
    const tenths = Math.floor((totalMs % 1000) / 100);

    const pad = (n) => String(n).padStart(2, '0');
    const base =
      hrs > 0 || opts.forceHours
        ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
        : `${pad(mins)}:${pad(secs)}`;

    return opts.showTenths ? `${base}.${tenths}` : base;
  }

  /**
   * Format seconds into a filename-safe stamp like "01-23" or "01-02-03".
   */
  function formatFilenameStamp(seconds) {
    return formatTime(seconds, { showTenths: false }).replace(/:/g, '-');
  }

  /**
   * Parse flexible timestamp input:
   *  - "90" or "90.5" -> 90 / 90.5
   *  - "1:30" or "01:30.5" -> 90 / 90.5
   *  - "1:02:03" -> 3723
   *  - "1h 2m 3s", "2m30s", "45s" -> seconds
   * Returns null if invalid.
   */
  function parseTime(input) {
    if (typeof input === 'number') {
      return Number.isFinite(input) && input >= 0 ? input : null;
    }
    if (typeof input !== 'string') return null;

    const trimmed = input.trim();
    if (!trimmed) return null;

    // Plain numeric seconds
    if (/^\d+(\.\d+)?$/.test(trimmed)) {
      const val = parseFloat(trimmed);
      return Number.isFinite(val) && val >= 0 ? val : null;
    }

    // Colon notation: MM:SS(.ms) or HH:MM:SS(.ms)
    if (/^\d{1,3}(:\d{1,2}){1,2}(\.\d+)?$/.test(trimmed)) {
      const parts = trimmed.split(':').map(Number);
      if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
      if (parts.length === 2) {
        const [m, s] = parts;
        if (s >= 60) return null;
        return m * 60 + s;
      }
      const [h, m, s] = parts;
      if (m >= 60 || s >= 60) return null;
      return h * 3600 + m * 60 + s;
    }

    // Human notation: 1h 2m 3s / 2m30s / 45s
    const hmsMatch = trimmed.match(
      /^(?:(\d+(?:\.\d+)?)h\s*)?(?:(\d+(?:\.\d+)?)m\s*)?(?:(\d+(?:\.\d+)?)s)?$/i
    );
    if (hmsMatch && (hmsMatch[1] || hmsMatch[2] || hmsMatch[3])) {
      const h = parseFloat(hmsMatch[1] || '0');
      const m = parseFloat(hmsMatch[2] || '0');
      const s = parseFloat(hmsMatch[3] || '0');
      const total = h * 3600 + m * 60 + s;
      return Number.isFinite(total) && total >= 0 ? total : null;
    }

    return null;
  }

  /**
   * Format byte count to human-readable string.
   */
  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    let idx = 0;
    let value = bytes;
    while (value >= 1024 && idx < units.length - 1) {
      value /= 1024;
      idx += 1;
    }
    return `${value.toFixed(value >= 10 || idx === 0 ? 1 : 2)} ${units[idx]}`;
  }

  /**
   * Sanitize a filename base (without extension).
   */
  function sanitizeFilename(name) {
    const cleaned = String(name || 'video')
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^[._]+|[._]+$/g, '');
    return cleaned.slice(0, 80) || 'trimmed_video';
  }

  /**
   * Strip extension from a filename.
   */
  function stripExtension(filename) {
    return String(filename || 'video').replace(/\.[^/.]+$/, '');
  }

  /**
   * Extract a YouTube video ID from common URL formats:
   *  - youtube.com/watch?v=ID
   *  - youtu.be/ID
   *  - youtube.com/shorts/ID
   *  - youtube.com/embed/ID
   *  - youtube.com/live/ID
   *  - raw 11-char video ID
   */
  function extractYouTubeId(input) {
    if (!input || typeof input !== 'string') return null;
    const raw = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;

    let url;
    try {
      url = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    } catch (_) {
      return null;
    }

    const host = url.hostname.replace(/^www\.|^m\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
    }

    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

      const parts = url.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) =>
        ['shorts', 'embed', 'live', 'v'].includes(p)
      );
      if (markerIdx !== -1 && parts[markerIdx + 1]) {
        const candidate = parts[markerIdx + 1];
        return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
      }
    }

    return null;
  }

  /**
   * Parse optional start timestamp (t= or start=) from a YouTube URL.
   */
  function extractYouTubeStart(input) {
    try {
      const url = new URL(input.startsWith('http') ? input : `https://${input}`);
      const tParam = url.searchParams.get('t') || url.searchParams.get('start');
      if (!tParam) return 0;
      const parsed = parseTime(tParam);
      return parsed !== null ? parsed : 0;
    } catch (_) {
      return 0;
    }
  }

  /**
   * Build shareable YouTube watch link at startTime.
   */
  function buildYouTubeWatchUrl(videoId, startSeconds) {
    const start = Math.max(0, Math.floor(startSeconds || 0));
    return `https://www.youtube.com/watch?v=${videoId}${start > 0 ? `&t=${start}s` : ''}`;
  }

  /**
   * Build YouTube embed URL bounded by start & end seconds.
   */
  function buildYouTubeEmbedUrl(videoId, startSeconds, endSeconds) {
    const start = Math.max(0, Math.floor(startSeconds || 0));
    const end = Math.max(start + 1, Math.floor(endSeconds || start + 1));
    return `https://www.youtube.com/embed/${videoId}?start=${start}&end=${end}&rel=0`;
  }

  /**
   * Validate a trim range against video duration.
   */
  function validateRange(start, end, duration) {
    if (start === null || !Number.isFinite(start)) {
      return { valid: false, error: 'Enter a valid start time (e.g. 00:10 or 10).' };
    }
    if (end === null || !Number.isFinite(end)) {
      return { valid: false, error: 'Enter a valid end time (e.g. 01:05 or 65).' };
    }
    if (start < 0) {
      return { valid: false, error: 'Start time cannot be negative.' };
    }
    if (Number.isFinite(duration) && duration > 0 && end > duration + 0.05) {
      return {
        valid: false,
        error: `End time exceeds video duration (${formatTime(duration)}).`
      };
    }
    if (end <= start) {
      return { valid: false, error: 'End time must be greater than start time.' };
    }
    if (end - start < 0.25) {
      return { valid: false, error: 'Selected clip must be at least 0.25 seconds long.' };
    }
    return { valid: true, error: '' };
  }

  const api = {
    clamp,
    formatTime,
    formatFilenameStamp,
    parseTime,
    formatBytes,
    sanitizeFilename,
    stripExtension,
    extractYouTubeId,
    extractYouTubeStart,
    buildYouTubeWatchUrl,
    buildYouTubeEmbedUrl,
    validateRange
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.YTTime = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
