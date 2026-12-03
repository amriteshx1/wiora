const activeScrollFraction = 0.85;

export function getPinnedScrollRange(track: HTMLElement, panel: HTMLElement) {
  const inset = parseFloat(getComputedStyle(panel).top) || 0;
  const start = track.getBoundingClientRect().top + window.scrollY - inset;
  const distance = Math.max(1, (track.offsetHeight - panel.offsetHeight) * activeScrollFraction);

  return { start, distance };
}
