// Best-time and run-count keepsakes in local storage.
// Storage can be unavailable in private windows or file previews,
// so every read and write is guarded and the game simply plays on
// without a remembered best when the browser refuses. Nothing here
// leaves the machine: the atlas remembers only how fast its own
// cartographer once escaped, and which run she is on. The run
// counter also sizes the next labyrinth and its lantern-oil
// budget, so remembering it keeps later expeditions growing
// gently instead of resetting to the first small maze every
// time the page is reopened in the same browser profile.
const BEST_KEY = 'lantern-atlas-best-seconds';
const RUN_KEY = 'lantern-atlas-run-count';

function readStoredNumber(key, fallback) {
  let value = fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number.parseFloat(raw) : fallback;
    value = Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  } catch (storageError) {
    value = fallback;
    void storageError;
  }
  return value;
}

function writeStoredNumber(key, value) {
  let stored = false;
  try {
    window.localStorage.setItem(key, String(value));
    stored = true;
  } catch (storageError) {
    stored = false;
    void storageError;
  }
  return stored;
}

export function loadBestSeconds() {
  return readStoredNumber(BEST_KEY, 0);
}

export function saveBestSeconds(seconds) {
  return writeStoredNumber(BEST_KEY, seconds);
}

export function loadRunCount() {
  const count = Math.floor(readStoredNumber(RUN_KEY, 1));
  return count > 0 ? count : 1;
}

export function saveRunCount(count) {
  return writeStoredNumber(RUN_KEY, count);
}
