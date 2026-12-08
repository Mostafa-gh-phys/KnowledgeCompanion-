import {mathjax} from 'mathjax-full/js/mathjax.js';
import {TeX} from 'mathjax-full/js/input/tex.js';
import {SVG} from 'mathjax-full/js/output/svg.js';
import {liteAdaptor} from 'mathjax-full/js/adaptors/liteAdaptor.js';
import {RegisterHTMLHandler} from 'mathjax-full/js/handlers/html.js';
import {AllPackages} from 'mathjax-full/js/input/tex/AllPackages.js';
import 'mathjax-full/js/input/tex/physics/PhysicsConfiguration.js';

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

const LENIENT_PACKAGES = [...AllPackages, 'physics'];
const STRICT_PACKAGES = LENIENT_PACKAGES.filter((p) => p !== 'noundefined');

const svgJax = new SVG({
  fontCache: 'none',
});

const lenientTexJax = new TeX({
  packages: LENIENT_PACKAGES,
});

const strictTexJax = new TeX({
  packages: STRICT_PACKAGES,
});

const lenientDoc = mathjax.document('', {
  InputJax: lenientTexJax,
  OutputJax: svgJax,
});

const strictDoc = mathjax.document('', {
  InputJax: strictTexJax,
  OutputJax: svgJax,
});

const MAX_CACHE_ENTRIES = 600;
const svgCache = new Map<string, {html: string; hasError: boolean}>();

export function getMathJaxStyleSheet(): string {
  try {
    const sheet = svgJax.styleSheet(lenientDoc) as Parameters<typeof adaptor.textContent>[0];
    return adaptor.textContent(sheet);
  } catch {
    return '';
  }
}

export function renderLatexToSvg(
  latex: string,
  displayMode = false,
  strictMode = false
): {html: string; hasError: boolean} {
  const clean = (latex || '\\;').trim() || '\\;';
  const cacheKey = `${displayMode ? 'D' : 'I'}:${strictMode ? 'S' : 'L'}:${clean}`;
  const cached = svgCache.get(cacheKey);
  if (cached) return cached;

  try {
    const doc = strictMode ? strictDoc : lenientDoc;
    const node = doc.convert(clean, {display: displayMode});
    const html = adaptor.outerHTML(node);
    const hasError = html.includes('data-mjx-error') || html.includes('merror');
    const result = {html, hasError};

    if (svgCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = svgCache.keys().next().value;
      if (oldestKey !== undefined) svgCache.delete(oldestKey);
    }
    svgCache.set(cacheKey, result);
    return result;
  } catch {
    return {html: '', hasError: true};
  }
}
