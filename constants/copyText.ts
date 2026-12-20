// Copies text on the web. Returns whether it really worked.
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // navigator.clipboard is missing on http pages and some in-app browsers: use the older way
  }
  if (typeof document === 'undefined') return false;
  const box = document.createElement('textarea');
  box.value = text;
  box.readOnly = true;   // keeps the phone keyboard closed
  box.style.position = 'fixed';
  box.style.opacity = '0';
  document.body.appendChild(box);
  try {
    box.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    box.remove();
  }
}
