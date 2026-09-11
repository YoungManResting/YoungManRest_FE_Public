const SOURCE_NAMES = new Map([
  ["developer.mozilla.org", "MDN"],
  ["developer.chrome.com", "Chrome Developers"],
  ["datatracker.ietf.org", "IETF Datatracker"],
  ["rfc-editor.org", "RFC Editor"],
]);

export function formatWhatIsSourceLabel(title: string, url: string) {
  const normalizedTitle = title.trim();
  const host = new URL(url).hostname.replace(/^www\./, "");
  return normalizedTitle === host || normalizedTitle === `www.${host}`
    ? (SOURCE_NAMES.get(host) ?? host)
    : normalizedTitle;
}
