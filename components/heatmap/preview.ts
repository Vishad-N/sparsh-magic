/**
 * A still copy of one of this site's pages, for drawing a heatmap over. Browser only.
 * Every script is taken out and the frame is sandboxed, so looking at a heatmap never counts as a visit
 * in Clarity or Meta, and no popup opens.
 */
export const VIEWPORTS = { pc: [1280, 800], tablet: [820, 1180], mobile: [390, 780] } as const;

const STILL = `<style>
*,*::before,*::after{animation-delay:-1s!important;animation-duration:.001s!important;transition:none!important}
html{scroll-behavior:auto!important}
</style>`;

export async function stillCopy(path: string, signal: AbortSignal): Promise<string> {
  const res = await fetch(path, { signal, credentials: 'same-origin' });
  if (!res.ok) throw new Error(`The page answered ${res.status}.`);
  const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
  doc.querySelectorAll('script, noscript, iframe, object, embed, meta[http-equiv], link[rel="preload"][as="script"], link[rel="modulepreload"]').forEach((el) => el.remove());
  // things that go away by themselves (the opening animation): the recorder does not count them either
  doc.querySelectorAll('[data-transient]').forEach((el) => el.remove());
  const base = doc.createElement('base');
  base.href = new URL(path, location.origin).href;
  doc.head.prepend(base);
  doc.head.insertAdjacentHTML('beforeend', STILL);
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}

/** Resolves once pictures and fonts have taken their space, or after a few seconds whatever happens. */
export async function settled(doc: Document) {
  const pictures = [...doc.images].filter((img) => !img.complete).map((img) => new Promise((done) => (img.onload = img.onerror = done)));
  await Promise.race([Promise.all([...pictures, doc.fonts?.ready]), new Promise((done) => setTimeout(done, 4000))]);
}

export type Place = {
  x: number;
  y: number;
  w: number;
  h: number;
  /** what it is, in words: Button “Book a call” */
  name: string;
  /** the heading it sits under */
  section: string;
  /** false for plain text or a picture: a click there did nothing */
  clickable: boolean;
};

const CONTROL = 'a[href],button,input,select,textarea,label,summary,[role="button"]';

const words = (el: Element | null | undefined, max = 48) => {
  // innerText keeps the breaks between blocks, so words from separate lines do not run together
  const raw = (el as HTMLElement | null | undefined)?.innerText ?? el?.textContent ?? '';
  const text = raw.split('\n').map((line) => line.trim()).filter(Boolean).join(', ').replace(/\s+/g, ' ').replace(/([.?!:,]),/g, '$1');
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

function find(doc: Document, selector: string): Element | null {
  // classes added by scripts are not on the still copy, so try again without any
  for (const attempt of [selector, selector.replace(/\.[A-Za-z_][\w-]*/g, '')]) {
    try {
      const el = doc.querySelector(attempt);
      if (el) return el;
    } catch {
      // a selector this browser cannot read
    }
  }
  return null;
}

export function headingsOf(doc: Document): { y: number; text: string }[] {
  const top = doc.defaultView?.scrollY ?? 0;
  return [...doc.querySelectorAll('main h1, main h2')]
    .map((h) => ({ y: h.getBoundingClientRect().top + top, height: h.getBoundingClientRect().height, text: words(h, 60) }))
    .filter((h) => h.height > 0 && h.text)
    .sort((a, b) => a.y - b.y);
}

export const sectionAt = (headings: { y: number; text: string }[], y: number) => headings.filter((h) => h.y <= y).at(-1)?.text ?? 'Top of the page';

function nameOf(el: Element): { name: string; clickable: boolean } {
  const control = el.closest(CONTROL);
  // text inside a heading is that heading
  const target = control ?? el.closest('h1,h2,h3,h4') ?? el;
  const tag = target.tagName;
  let kind = 'Text';
  let text = words(target);
  if (tag === 'A') kind = 'Link';
  else if (tag === 'BUTTON' || target.getAttribute('role') === 'button') kind = 'Button';
  else if (tag === 'SUMMARY') kind = 'Expander';
  else if (tag === 'LABEL') kind = 'Choice';
  else if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
    const input = target as HTMLInputElement;
    kind = input.type === 'radio' || input.type === 'checkbox' ? 'Choice' : 'Field';
    text = words(input.labels?.[0]) || input.getAttribute('aria-label') || input.placeholder || '';
  } else if (/^H[1-6]$/.test(tag)) kind = 'Heading';
  else if (tag === 'IMG' || tag === 'svg' || tag === 'VIDEO') {
    kind = 'Picture';
    text = target.getAttribute('alt') ?? '';
  } else if (target.children.length > 3 || (target.textContent?.length ?? 0) > 160) kind = 'Block';
  text ||= target.getAttribute('aria-label') ?? '';
  if (kind === 'Block') text = words(target.querySelector('h1,h2,h3')) || words(target, 32);
  return { name: text ? `${kind} “${text}”` : kind, clickable: Boolean(control) };
}

export function locate(doc: Document, selector: string, headings: { y: number; text: string }[]): Place | null {
  const el = find(doc, selector);
  if (!el) return null;
  const view = doc.defaultView!;
  // a hidden radio button is drawn as its label
  let shown: Element = el;
  let box = shown.getBoundingClientRect();
  if (box.width < 4 || box.height < 4) {
    const label = (el as HTMLInputElement).labels?.[0] ?? el.parentElement;
    if (!label) return null;
    shown = label;
    box = shown.getBoundingClientRect();
  }
  if (box.width < 4 || box.height < 4 || view.getComputedStyle(shown).visibility === 'hidden') return null;
  const y = box.top + view.scrollY;
  return { x: box.left + view.scrollX, y, w: box.width, h: box.height, section: sectionAt(headings, y + box.height / 2), ...nameOf(el) };
}
