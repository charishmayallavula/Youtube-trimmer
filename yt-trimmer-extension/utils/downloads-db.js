/**
 * IndexedDB storage helper for YT Trimmer downloaded/trimmed video library.
 * Stores actual trimmed video Blobs locally so users can watch, re-download,
 * or further trim their downloaded clips right inside the extension.
 */
(function (global) {
  'use strict';

  const DB_NAME = 'yt_trimmer_downloads_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'clips';

  let dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is not supported in this browser.'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (ev) => {
        const db = ev.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, {
            keyPath: 'id',
            autoIncrement: true
          });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('Could not open Downloads database.'));
      };
    });
    return dbPromise;
  }

  /**
   * Capture a lightweight JPEG thumbnail data URL from a video Blob.
   */
  async function captureThumbnail(blob) {
    if (!blob) return '';
    let url = null;
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    try {
      url = URL.createObjectURL(blob);
      video.src = url;

      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => resolve(), 5000);
        video.addEventListener(
          'loadedmetadata',
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
        video.addEventListener(
          'error',
          () => {
            clearTimeout(timer);
            reject(new Error('Preview load error'));
          },
          { once: true }
        );
      });

      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      const target = dur > 0.5 ? Math.min(dur * 0.25, 2) : 0;
      if (target > 0) {
        video.currentTime = target;
        await new Promise((resolve) => {
          const timer = setTimeout(resolve, 2500);
          video.addEventListener(
            'seeked',
            () => {
              clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
        });
      }

      const w = video.videoWidth || 320;
      const h = video.videoHeight || 180;
      const maxW = 360;
      const scale = w > maxW ? maxW / w : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.72);
    } catch (_) {
      return '';
    } finally {
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (url) URL.revokeObjectURL(url);
    }
  }

  /**
   * Save a downloaded/trimmed clip into IndexedDB.
   * Returns the auto-generated numeric ID.
   */
  async function saveClip(meta) {
    const db = await openDb();
    const thumbnail = meta.thumbnail || (await captureThumbnail(meta.blob));
    const record = {
      name: meta.name || 'trimmed_video.webm',
      blob: meta.blob,
      mimeType: (meta.blob && meta.blob.type) || meta.mimeType || 'video/webm',
      size: meta.blob ? meta.blob.size : 0,
      ext: meta.ext || 'webm',
      start: Number(meta.start) || 0,
      end: Number(meta.end) || 0,
      duration: Number(meta.duration) || 0,
      width: Number(meta.width) || 0,
      height: Number(meta.height) || 0,
      thumbnail,
      createdAt: Date.now()
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).add(record);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Failed to save clip.'));
    });
  }

  /**
   * Return all saved clip metadata (without keeping heavy Blobs in memory if unneeded).
   */
  async function getAllClips() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result || []).map((row) => ({
          id: row.id,
          name: row.name,
          mimeType: row.mimeType,
          size: row.size,
          ext: row.ext,
          start: row.start,
          end: row.end,
          duration: row.duration,
          width: row.width,
          height: row.height,
          thumbnail: row.thumbnail || '',
          createdAt: row.createdAt
        }));
        rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        resolve(rows);
      };
      req.onerror = () => reject(req.error || new Error('Failed to load clips.'));
    });
  }

  /**
   * Get full clip record including its video Blob.
   */
  async function getClip(id) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(Number(id));
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error('Failed to fetch clip.'));
    });
  }

  async function deleteClip(id) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).delete(Number(id));
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error || new Error('Failed to delete clip.'));
    });
  }

  async function clearAll() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error || new Error('Failed to clear downloads.'));
    });
  }

  async function getStats() {
    const clips = await getAllClips();
    const totalBytes = clips.reduce((acc, c) => acc + (c.size || 0), 0);
    return { count: clips.length, totalBytes };
  }

  global.YTDownloadsDB = {
    saveClip,
    getAllClips,
    getClip,
    deleteClip,
    clearAll,
    getStats,
    captureThumbnail
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
