/**
 * Client-side video trimming engine using HTML5 Video + Canvas + Web Audio + MediaRecorder.
 * Runs 100% locally in Chrome with zero external dependencies or uploads.
 */
(function (global) {
  'use strict';

  const FORMAT_CANDIDATES = [
    {
      id: 'webm-vp9',
      label: 'WebM (VP9 + Opus) — Recommended',
      mimeType: 'video/webm;codecs=vp9,opus',
      extension: 'webm'
    },
    {
      id: 'webm-vp8',
      label: 'WebM (VP8 + Opus) — Compatible',
      mimeType: 'video/webm;codecs=vp8,opus',
      extension: 'webm'
    },
    {
      id: 'mp4-avc',
      label: 'MP4 (H.264 + AAC)',
      mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      extension: 'mp4'
    },
    {
      id: 'mp4-plain',
      label: 'MP4 (Browser Default)',
      mimeType: 'video/mp4',
      extension: 'mp4'
    },
    {
      id: 'webm-plain',
      label: 'WebM (Browser Default)',
      mimeType: 'video/webm',
      extension: 'webm'
    }
  ];

  const QUALITY_PRESETS = {
    standard: { label: 'Standard (2.5 Mbps)', videoBps: 2_500_000, audioBps: 128_000 },
    high: { label: 'High (5 Mbps)', videoBps: 5_000_000, audioBps: 192_000 },
    ultra: { label: 'Ultra (10 Mbps)', videoBps: 10_000_000, audioBps: 256_000 }
  };

  function getSupportedFormats() {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) {
      return [];
    }
    const seen = new Set();
    const list = [];
    for (const candidate of FORMAT_CANDIDATES) {
      if (MediaRecorder.isTypeSupported(candidate.mimeType)) {
        // Avoid listing two generic fallbacks of the same extension if codec-specific exists
        if (candidate.id === 'webm-plain' && seen.has('webm')) continue;
        if (candidate.id === 'mp4-plain' && seen.has('mp4')) continue;
        seen.add(candidate.extension);
        list.push(candidate);
      }
    }
    return list;
  }

  function estimateOutputBytes(durationSeconds, qualityKey, includeAudio) {
    const preset = QUALITY_PRESETS[qualityKey] || QUALITY_PRESETS.high;
    const totalBps = preset.videoBps + (includeAudio ? preset.audioBps : 0);
    return Math.round((totalBps / 8) * Math.max(0, durationSeconds));
  }

  function waitForEvent(target, eventName, timeoutMs, signal) {
    return new Promise((resolve, reject) => {
      if (signal && signal.aborted) {
        reject(new DOMException('Trim cancelled', 'AbortError'));
        return;
      }

      let timer = null;
      const cleanup = () => {
        if (timer) clearTimeout(timer);
        target.removeEventListener(eventName, onEvent);
        target.removeEventListener('error', onError);
        if (signal) signal.removeEventListener('abort', onAbort);
      };

      const onEvent = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error('Could not decode the selected video file.'));
      };
      const onAbort = () => {
        cleanup();
        reject(new DOMException('Trim cancelled', 'AbortError'));
      };

      target.addEventListener(eventName, onEvent, { once: true });
      target.addEventListener('error', onError, { once: true });
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
      if (timeoutMs) {
        timer = setTimeout(() => {
          cleanup();
          resolve();
        }, timeoutMs);
      }
    });
  }

  /**
   * Generate evenly-spaced thumbnail data URLs for the visual timeline.
   */
  async function generateThumbnails(objectUrl, count, signal) {
    const thumbs = [];
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;

    try {
      await waitForEvent(video, 'loadedmetadata', 10000, signal);
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return [];

      const thumbHeight = 56;
      const ratio = video.videoWidth > 0 && video.videoHeight > 0
        ? video.videoWidth / video.videoHeight
        : 16 / 9;
      const thumbWidth = Math.max(48, Math.round(thumbHeight * ratio));

      const canvas = document.createElement('canvas');
      canvas.width = thumbWidth;
      canvas.height = thumbHeight;
      const ctx = canvas.getContext('2d');

      const total = Math.max(4, Math.min(count || 12, 20));
      for (let i = 0; i < total; i++) {
        if (signal && signal.aborted) break;
        const t = (duration * (i + 0.5)) / total;
        video.currentTime = Math.min(duration - 0.05, Math.max(0, t));
        await waitForEvent(video, 'seeked', 4000, signal);
        ctx.drawImage(video, 0, 0, thumbWidth, thumbHeight);
        thumbs.push(canvas.toDataURL('image/jpeg', 0.65));
      }
      return thumbs;
    } catch (_) {
      return thumbs;
    } finally {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
  }

  /**
   * Trim a video slice [startTime, endTime] from `objectUrl`.
   *
   * @param {object} options
   * @param {string} options.objectUrl
   * @param {number} options.startTime
   * @param {number} options.endTime
   * @param {string} [options.mimeType]
   * @param {string} [options.quality='high']
   * @param {boolean} [options.includeAudio=true]
   * @param {boolean} [options.muteMonitor=true]
   * @param {AbortSignal} [options.signal]
   * @param {function} [options.onProgress] - ({progress, elapsed, remaining, currentTime, previewCanvas})
   * @returns {Promise<{blob: Blob, mimeType: string, extension: string, duration: number, width: number, height: number}>}
   */
  async function trimVideo(options) {
    const {
      objectUrl,
      startTime,
      endTime,
      mimeType,
      quality = 'high',
      includeAudio = true,
      muteMonitor = true,
      signal,
      onProgress
    } = options;

    if (!objectUrl) throw new Error('No video file loaded.');
    if (typeof MediaRecorder === 'undefined') {
      throw new Error('MediaRecorder API is not available in this browser.');
    }

    const supported = getSupportedFormats();
    const chosenFormat =
      supported.find((f) => f.mimeType === mimeType) ||
      supported[0] || {
        mimeType: 'video/webm',
        extension: 'webm'
      };
    const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.high;
    const clipDuration = Math.max(0.25, endTime - startTime);

    const exportVideo = document.createElement('video');
    exportVideo.preload = 'auto';
    exportVideo.playsInline = true;
    exportVideo.src = objectUrl;
    // Keep element unmuted when routing through Web Audio so audio track has samples.
    exportVideo.muted = !includeAudio;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });

    let audioCtx = null;
    let combinedStream = null;
    let recorder = null;
    let drawInterval = null;
    let checkInterval = null;
    let finished = false;
    let abortHandler = null;

    const cleanup = () => {
      if (drawInterval) {
        clearInterval(drawInterval);
        drawInterval = null;
      }
      if (checkInterval) {
        clearInterval(checkInterval);
        checkInterval = null;
      }
      if (signal && abortHandler) {
        signal.removeEventListener('abort', abortHandler);
        abortHandler = null;
      }
      try {
        exportVideo.pause();
      } catch (_) {}
      if (combinedStream) {
        combinedStream.getTracks().forEach((t) => {
          try {
            t.stop();
          } catch (_) {}
        });
        combinedStream = null;
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      exportVideo.removeAttribute('src');
      exportVideo.load();
    };

    try {
      await waitForEvent(exportVideo, 'loadedmetadata', 15000, signal);

      const width = exportVideo.videoWidth || 1280;
      const height = exportVideo.videoHeight || 720;
      canvas.width = width;
      canvas.height = height;

      // Seek precisely to startTime before starting recording
      const mediaDur =
        Number.isFinite(exportVideo.duration) && exportVideo.duration > 0
          ? exportVideo.duration
          : endTime;
      const safeStart = Math.max(0, Math.min(startTime, Math.max(0, mediaDur - 0.05)));
      const safeEnd = Math.min(mediaDur, Math.max(safeStart + 0.1, endTime));
      exportVideo.currentTime = safeStart;
      await waitForEvent(exportVideo, 'seeked', 10000, signal);

      // Paint initial frame so frame 0 is never black
      ctx.drawImage(exportVideo, 0, 0, width, height);

      // Build output stream from canvas (video) + Web Audio (audio)
      const canvasStream = canvas.captureStream(30);
      const tracks = [...canvasStream.getVideoTracks()];

      if (includeAudio) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            audioCtx = new AudioCtx();
            if (audioCtx.state === 'suspended') {
              await audioCtx.resume();
            }
            const source = audioCtx.createMediaElementSource(exportVideo);
            const destination = audioCtx.createMediaStreamDestination();
            source.connect(destination);
            // Only output to user's speakers if "muteMonitor" is disabled
            if (!muteMonitor) {
              source.connect(audioCtx.destination);
            }
            const audioTracks = destination.stream.getAudioTracks();
            if (audioTracks.length > 0) {
              tracks.push(...audioTracks);
            }
          }
        } catch (_) {
          // Graceful fallback to captureStream audio if available
          try {
            if (typeof exportVideo.captureStream === 'function') {
              const vs = exportVideo.captureStream();
              const at = vs.getAudioTracks();
              if (at.length > 0) tracks.push(...at);
            }
          } catch (_) {
            // Video-only export if audio graph cannot be attached
          }
        }
      }

      combinedStream = new MediaStream(tracks);

      const recorderOptions = {
        mimeType: chosenFormat.mimeType,
        videoBitsPerSecond: preset.videoBps
      };
      if (includeAudio && tracks.some((t) => t.kind === 'audio')) {
        recorderOptions.audioBitsPerSecond = preset.audioBps;
      }

      const chunks = [];
      let resolveStop;
      let rejectStop;
      const recordingDone = new Promise((resolve, reject) => {
        resolveStop = resolve;
        rejectStop = reject;
      });

      try {
        recorder = new MediaRecorder(combinedStream, recorderOptions);
      } catch (_) {
        recorder = new MediaRecorder(combinedStream);
      }

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };
      recorder.onerror = (ev) => {
        rejectStop(ev.error || new Error('MediaRecorder encountered an error.'));
      };
      recorder.onstop = () => {
        resolveStop();
      };

      const stopRecording = () => {
        if (finished) return;
        finished = true;
        try {
          exportVideo.pause();
        } catch (_) {}
        if (recorder && recorder.state !== 'inactive') {
          try {
            recorder.stop();
          } catch (err) {
            rejectStop(err);
          }
        } else {
          resolveStop();
        }
      };

      abortHandler = () => {
        finished = true;
        try {
          if (recorder && recorder.state !== 'inactive') recorder.stop();
        } catch (_) {}
        rejectStop(new DOMException('Trim cancelled', 'AbortError'));
      };
      if (signal) {
        signal.addEventListener('abort', abortHandler, { once: true });
      }

      // Draw video frames at ~30fps (works even if rAF is throttled)
      drawInterval = setInterval(() => {
        if (!finished && exportVideo.readyState >= 2) {
          ctx.drawImage(exportVideo, 0, 0, width, height);
        }
      }, 33);

      const startedWallMs = performance.now();
      recorder.start(250);
      try {
        await exportVideo.play();
      } catch (playErr) {
        // Fallback if browser autoplay policy blocks unmuted playback after async seek
        exportVideo.muted = true;
        await exportVideo.play();
      }

      const reportProgress = () => {
        if (finished) return;
        const cur = Math.max(safeStart, Math.min(safeEnd, exportVideo.currentTime));
        const elapsed = Math.max(0, cur - safeStart);
        const progress = Math.min(0.99, elapsed / Math.max(0.1, safeEnd - safeStart));
        const remaining = Math.max(0, (safeEnd - cur));
        if (typeof onProgress === 'function') {
          onProgress({
            progress,
            elapsed,
            remaining,
            currentTime: cur,
            canvas
          });
        }
        if (cur >= safeEnd - 0.02 || exportVideo.ended) {
          ctx.drawImage(exportVideo, 0, 0, width, height);
          stopRecording();
        }
      };

      checkInterval = setInterval(reportProgress, 60);
      exportVideo.addEventListener('ended', () => {
        if (!finished) {
          ctx.drawImage(exportVideo, 0, 0, width, height);
          stopRecording();
        }
      });

      // Absolute safety timeout (clipDuration + 10s buffer)
      const safetyTimeout = setTimeout(() => {
        if (!finished) stopRecording();
      }, (clipDuration + 10) * 1000);

      try {
        await recordingDone;
      } finally {
        clearTimeout(safetyTimeout);
      }

      if (signal && signal.aborted) {
        throw new DOMException('Trim cancelled', 'AbortError');
      }

      const finalMime = recorder.mimeType || chosenFormat.mimeType;
      const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
      let blob = new Blob(chunks, { type: finalMime });

      if (!blob.size) {
        throw new Error('Export produced an empty video file. Try another output format.');
      }

      // Patch WebM EBML Duration metadata for accurate length & seeking
      const actualDurationMs = Math.max(
        clipDuration * 1000,
        Math.min(performance.now() - startedWallMs, (clipDuration + 0.5) * 1000)
      );
      if (ext === 'webm' && global.YTWebmDuration && global.YTWebmDuration.fixWebmDuration) {
        blob = await global.YTWebmDuration.fixWebmDuration(blob, actualDurationMs);
      }

      if (typeof onProgress === 'function') {
        onProgress({
          progress: 1,
          elapsed: clipDuration,
          remaining: 0,
          currentTime: safeEnd,
          canvas
        });
      }

      return {
        blob,
        mimeType: blob.type || finalMime,
        extension: ext,
        duration: clipDuration,
        width,
        height
      };
    } finally {
      cleanup();
    }
  }

  global.YTTrimmer = {
    QUALITY_PRESETS,
    getSupportedFormats,
    estimateOutputBytes,
    generateThumbnails,
    trimVideo
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
