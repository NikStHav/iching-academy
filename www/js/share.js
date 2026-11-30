// Sharing: plain text via the native share sheet / Web Share, and saving a text file (backup).
import { plugin } from './cap.js';
import { t } from './i18n.js';

export async function shareText(title, text) {
  const Share = plugin('Share');
  if (Share) { await Share.share({ title, text, dialogTitle: title }).catch(() => {}); return 'shared'; }
  if (navigator.share) { await navigator.share({ title, text }).catch(() => {}); return 'shared'; }
  try { await navigator.clipboard.writeText(text); return 'copied'; } catch { return 'failed'; }
}

/** Save/share a text file. Native: share sheet; browser: download. */
export async function shareTextFile(filename, text, mime = 'application/json') {
  const FS = plugin('Filesystem'), Share = plugin('Share');
  if (FS && Share) {
    const { uri } = await FS.writeFile({ path: filename, data: text, directory: 'CACHE', encoding: 'utf8' });
    await Share.share({ title: filename, files: [uri], dialogTitle: t('Save your backup') }).catch(() => {});
    return 'shared';
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
