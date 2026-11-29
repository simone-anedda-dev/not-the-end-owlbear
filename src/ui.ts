// Browser-side UI helpers: keeping what people are typing across re-renders, in-page
// notifications, and two-step confirmation. These replace window.alert/confirm/prompt,
// which an embedding iframe may block.

type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Draft = { value?: string; checked?: boolean };

/**
 * Fields inside an element with `data-draft-scope` are composer fields (for example
 * "add codex entry"): their drafts survive until the composer is submitted and
 * `clearDrafts` is called. Other fields save on change, so their draft is dropped as
 * soon as the change event fires.
 */
const drafts = new Map<string, Draft>();
const openDetails = new Set<string>();

function isField(el: unknown): el is FieldElement {
  return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;
}

const isToggle = (el: FieldElement) => el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio");

/** A selector that finds the same field after a re-render, or null if it has no stable identity. */
function fieldKey(el: Element): string | null {
  if (el.id) return `#${CSS.escape(el.id)}`;
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith("data-") && attr.name !== "data-draft-scope") return `[${attr.name}=${JSON.stringify(attr.value)}]`;
  }
  return null;
}

function detailsKey(el: HTMLDetailsElement): string | null {
  return el.id ? `#${CSS.escape(el.id)}` : el.dataset.key ? `details[data-key=${JSON.stringify(el.dataset.key)}]` : null;
}

export function installDraftTracking(): void {
  document.addEventListener(
    "input",
    (event) => {
      const el = event.target;
      if (!isField(el) || (el instanceof HTMLInputElement && el.type === "file")) return;
      const key = fieldKey(el);
      if (key) drafts.set(key, isToggle(el) ? { checked: (el as HTMLInputElement).checked } : { value: el.value });
    },
    true,
  );
  document.addEventListener(
    "change",
    (event) => {
      const el = event.target;
      if (!isField(el) || el.closest("[data-draft-scope]")) return;
      const key = fieldKey(el);
      if (key) drafts.delete(key);
    },
    true,
  );
  document.addEventListener(
    "toggle",
    (event) => {
      const el = event.target;
      if (!(el instanceof HTMLDetailsElement)) return;
      const key = detailsKey(el);
      if (!key) return;
      if (el.open) openDetails.add(key);
      else openDetails.delete(key);
    },
    true,
  );
}

/** Forgets drafts for every field inside the given scope (call after submitting a composer). */
export function clearDrafts(scope: Element | null): void {
  if (!scope) return;
  scope.querySelectorAll("input,textarea,select").forEach((el) => {
    const key = fieldKey(el);
    if (key) drafts.delete(key);
  });
}

/** Forgets drafts whose field selector starts with the prefix, even if the fields are no longer on screen. */
export function forgetDraftsWithPrefix(prefix: string): void {
  for (const key of Array.from(drafts.keys())) if (key.startsWith(prefix)) drafts.delete(key);
}

export function forgetDraft(el: Element | null): void {
  const key = el && fieldKey(el);
  if (key) drafts.delete(key);
}

type UiSnapshot = { focusKey: string | null; selection: [number, number] | null; scrollY: number; scrolled: Array<[string, number]> };

export function captureUi(root: HTMLElement): UiSnapshot {
  const active = document.activeElement;
  const focusKey = active && root.contains(active) ? fieldKey(active) ?? (active.id ? `#${CSS.escape(active.id)}` : null) : null;
  let selection: [number, number] | null = null;
  if ((active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) && active.selectionStart !== null) {
    try {
      selection = [active.selectionStart, active.selectionEnd ?? active.selectionStart];
    } catch {
      selection = null;
    }
  }
  const scrolled: Array<[string, number]> = [];
  root.querySelectorAll<HTMLElement>("[data-scroll-key]").forEach((el) => scrolled.push([el.dataset.scrollKey!, el.scrollTop]));
  return { focusKey, selection, scrollY: window.scrollY, scrolled };
}

/** Puts drafts, open panels, focus and scroll positions back after the DOM was rebuilt. */
export function restoreUi(root: HTMLElement, snapshot: UiSnapshot): void {
  for (const [key, draft] of drafts) {
    const el = root.querySelector(key);
    if (!isField(el) || el.disabled) continue;
    if (draft.checked !== undefined && isToggle(el)) (el as HTMLInputElement).checked = draft.checked;
    else if (draft.value !== undefined) {
      if (el instanceof HTMLSelectElement && !Array.from(el.options).some((option) => option.value === draft.value)) continue;
      el.value = draft.value;
    }
  }
  for (const key of openDetails) {
    const el = root.querySelector(key);
    if (el instanceof HTMLDetailsElement) el.open = true;
  }
  for (const [key, top] of snapshot.scrolled) {
    const el = root.querySelector<HTMLElement>(`[data-scroll-key=${JSON.stringify(key)}]`);
    if (el) el.scrollTop = top;
  }
  if (snapshot.focusKey) {
    const el = root.querySelector<HTMLElement>(snapshot.focusKey);
    if (el && !(el as HTMLInputElement).disabled) {
      el.focus({ preventScroll: true });
      if (snapshot.selection && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
        try {
          el.setSelectionRange(...snapshot.selection);
        } catch {
          /* number inputs do not support selection ranges */
        }
      }
    }
  }
  window.scrollTo({ top: snapshot.scrollY });
}

/** Gives every unlabeled field an accessible name from its placeholder. */
export function labelFromPlaceholders(root: HTMLElement): void {
  root.querySelectorAll<FieldElement>("input,textarea,select").forEach((el) => {
    if (el.labels?.length || el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby")) return;
    const placeholder = el.getAttribute("placeholder");
    if (placeholder) el.setAttribute("aria-label", placeholder);
  });
}

// ---- notifications -----------------------------------------------------------

let toastRegion: HTMLElement | null = null;

export function notify(message: string, kind: "info" | "error" = "info", closeLabel = "Close"): void {
  if (!toastRegion) {
    toastRegion = document.createElement("div");
    toastRegion.className = "toast-region";
    toastRegion.setAttribute("role", "status");
    toastRegion.setAttribute("aria-live", "polite");
    document.body.append(toastRegion);
  }
  const toast = document.createElement("div");
  toast.className = `toast toast-${kind}`;
  const text = document.createElement("span");
  text.textContent = message;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "toast-close";
  close.textContent = "×";
  close.setAttribute("aria-label", closeLabel);
  close.addEventListener("click", () => toast.remove());
  toast.append(text, close);
  toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), kind === "error" ? 9000 : 5000);
}

/**
 * Two-step confirmation on the button itself: the first click arms it and changes its
 * label; a second click within a few seconds runs the action.
 */
export function confirmByRepeat(button: HTMLButtonElement, confirmLabel: string, action: () => void | Promise<void>): void {
  button.addEventListener("click", () => {
    if (button.dataset.armed === "true") {
      delete button.dataset.armed;
      void action();
      return;
    }
    const original = button.textContent ?? "";
    button.dataset.armed = "true";
    button.textContent = confirmLabel;
    window.setTimeout(() => {
      if (button.isConnected && button.dataset.armed === "true") {
        delete button.dataset.armed;
        button.textContent = original;
      }
    }, 4000);
  });
}
