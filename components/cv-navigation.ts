/** A search result can be inside a section, a group and an individual entry. */
function revealCvTarget(target: HTMLElement) {
  for (
    let group = target.closest('details');
    group;
    group = group.parentElement?.closest('details') ?? null
  )
    group.open = true;
}

export function goToCvTarget(target: HTMLElement) {
  revealCvTarget(target);
  const focusTarget =
    target instanceof HTMLDetailsElement
      ? target.querySelector('summary')
      : target;
  focusTarget?.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: 'instant' });
}
