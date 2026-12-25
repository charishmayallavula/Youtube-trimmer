/**
 * Lightweight pure-JS WebM Duration EBML metadata patcher.
 * Chrome's MediaRecorder outputs WebM streams without a Duration element,
 * causing some players to display 0:00 or disable seeking. This helper
 * inserts/updates the EBML Info -> Duration float64 field so exported clips
 * have accurate duration and smooth seeking.
 */
(function (global) {
  'use strict';

  const ID_SEGMENT = 0x18538067;
  const ID_INFO = 0x1549a966;
  const ID_TIMECODE_SCALE = 0x2ad7b1;
  const ID_DURATION = 0x4489;

  function readVintLength(firstByte) {
    for (let i = 0; i < 8; i++) {
      if ((firstByte & (0x80 >> i)) !== 0) return i + 1;
    }
    return -1;
  }

  function readElementId(bytes, offset) {
    if (offset >= bytes.length) return null;
    const len = readVintLength(bytes[offset]);
    if (len < 1 || len > 4 || offset + len > bytes.length) return null;
    let id = 0;
    for (let i = 0; i < len; i++) {
      id = id * 256 + bytes[offset + i];
    }
    return { id, len };
  }

  function readElementSize(bytes, offset) {
    if (offset >= bytes.length) return null;
    const len = readVintLength(bytes[offset]);
    if (len < 1 || offset + len > bytes.length) return null;

    let value = bytes[offset] & ((0x80 >> (len - 1)) - 1);
    let allOnes = value === (0x80 >> (len - 1)) - 1;
    for (let i = 1; i < len; i++) {
      value = value * 256 + bytes[offset + i];
      if (bytes[offset + i] !== 0xff) allOnes = false;
    }
    return { size: allOnes ? -1 : value, len, unknown: allOnes };
  }

  function readUint(bytes, offset, size) {
    let val = 0;
    for (let i = 0; i < size; i++) {
      val = val * 256 + bytes[offset + i];
    }
    return val;
  }

  function encodeFloat64Element(idBytes, value) {
    const out = new Uint8Array(idBytes.length + 1 + 8);
    out.set(idBytes, 0);
    out[idBytes.length] = 0x88; // VINT size = 8 bytes
    const view = new DataView(out.buffer);
    view.setFloat64(idBytes.length + 1, value, false);
    return out;
  }

  function findFirstChild(bytes, start, end, targetId) {
    let pos = start;
    while (pos < end) {
      const idInfo = readElementId(bytes, pos);
      if (!idInfo) return null;
      const sizeInfo = readElementSize(bytes, pos + idInfo.len);
      if (!sizeInfo) return null;

      const dataStart = pos + idInfo.len + sizeInfo.len;
      const dataEnd =
        sizeInfo.unknown || sizeInfo.size < 0
          ? end
          : Math.min(end, dataStart + sizeInfo.size);

      if (idInfo.id === targetId) {
        return {
          start: pos,
          dataStart,
          dataEnd,
          sizeOffset: pos + idInfo.len,
          sizeLen: sizeInfo.len,
          size: sizeInfo.size,
          unknown: sizeInfo.unknown
        };
      }
      if (sizeInfo.unknown || dataEnd <= pos) return null;
      pos = dataEnd;
    }
    return null;
  }

  /**
   * Re-encode an EBML VINT size using the same byte length when possible.
   */
  function writeVintSize(bytes, offset, len, newSize) {
    if (len < 1 || len > 8) return false;
    const maxVal = Math.pow(2, 7 * len) - 2;
    if (newSize > maxVal) return false;

    let remaining = newSize;
    for (let i = len - 1; i >= 0; i--) {
      bytes[offset + i] = remaining & 0xff;
      remaining = Math.floor(remaining / 256);
    }
    bytes[offset] |= 0x80 >> (len - 1);
    return true;
  }

  /**
   * Patch WebM Blob duration in milliseconds.
   * Returns the original Blob safely if structure cannot be patched.
   */
  async function fixWebmDuration(blob, durationMs) {
    try {
      if (!blob || !blob.type.includes('webm') || !Number.isFinite(durationMs) || durationMs <= 0) {
        return blob;
      }

      // Only read head section (metadata sits in the first ~64KB)
      const headSize = Math.min(blob.size, 131072);
      const headBuffer = await blob.slice(0, headSize).arrayBuffer();
      const headBytes = new Uint8Array(headBuffer);

      const segment = findFirstChild(headBytes, 0, headBytes.length, ID_SEGMENT);
      if (!segment) return blob;

      const info = findFirstChild(headBytes, segment.dataStart, segment.dataEnd, ID_INFO);
      if (!info || info.unknown) return blob;

      const timecodeEl = findFirstChild(
        headBytes,
        info.dataStart,
        info.dataEnd,
        ID_TIMECODE_SCALE
      );
      const timecodeScale = timecodeEl
        ? readUint(headBytes, timecodeEl.dataStart, timecodeEl.dataEnd - timecodeEl.dataStart)
        : 1000000;
      const safeScale = timecodeScale > 0 ? timecodeScale : 1000000;
      const scaledDuration = (durationMs * 1000000) / safeScale;

      const existingDuration = findFirstChild(
        headBytes,
        info.dataStart,
        info.dataEnd,
        ID_DURATION
      );

      // Fast in-place patch if Duration already exists as float32 or float64
      if (existingDuration) {
        const dSize = existingDuration.dataEnd - existingDuration.dataStart;
        if (dSize === 8 || dSize === 4) {
          const patched = new Uint8Array(headBytes);
          const view = new DataView(patched.buffer);
          if (dSize === 8) {
            view.setFloat64(existingDuration.dataStart, scaledDuration, false);
          } else {
            view.setFloat32(existingDuration.dataStart, scaledDuration, false);
          }
          return new Blob([patched, blob.slice(headSize)], { type: blob.type });
        }
        return blob;
      }

      // Insert a new Duration (float64, 11 bytes) right inside Info
      const durationEl = encodeFloat64Element([0x44, 0x89], scaledDuration);
      const newInfoSize = info.size + durationEl.length;
      const patchedHead = new Uint8Array(headBytes);

      let newInfoSizeBytes = null;
      if (writeVintSize(patchedHead, info.sizeOffset, info.sizeLen, newInfoSize)) {
        newInfoSizeBytes = patchedHead.subarray(info.sizeOffset, info.sizeOffset + info.sizeLen);
      } else {
        // Re-encode Info size with one extra VINT byte if it overflowed (e.g. >126 bytes on 1-byte VINT)
        const nextLen = info.sizeLen + 1;
        if (nextLen > 8) return blob;
        const expanded = new Uint8Array(nextLen);
        if (!writeVintSize(expanded, 0, nextLen, newInfoSize)) return blob;
        newInfoSizeBytes = expanded;
      }

      const sizeDelta = newInfoSizeBytes.length - info.sizeLen;

      // If Segment has a known size, bump it by durationEl.length + sizeDelta too
      if (!segment.unknown && segment.size >= 0) {
        if (
          !writeVintSize(
            patchedHead,
            segment.sizeOffset,
            segment.sizeLen,
            segment.size + durationEl.length + sizeDelta
          )
        ) {
          return blob;
        }
      }

      const beforeSize = patchedHead.subarray(0, info.sizeOffset);
      const infoBody = patchedHead.subarray(info.dataStart, info.dataEnd);
      const afterInfo = patchedHead.subarray(info.dataEnd);
      return new Blob([beforeSize, newInfoSizeBytes, infoBody, durationEl, afterInfo, blob.slice(headSize)], {
        type: blob.type
      });
    } catch (_) {
      return blob;
    }
  }

  global.YTWebmDuration = { fixWebmDuration };
})(typeof globalThis !== 'undefined' ? globalThis : window);
