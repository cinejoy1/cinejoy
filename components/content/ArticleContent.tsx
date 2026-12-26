import { getImageProps } from 'next/image';
import AdSlot from '@/components/ads/AdSlot';
import { slugText } from '@/lib/links';

const VOID_TAGS = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/**
 * Splits article HTML at its [AD] markers. A marker can sit inside an open
 * element, so each part closes what is open and the next part opens it again.
 * Without that, the browser repairs the broken HTML and React reports a mismatch.
 */
function splitAtAds(html: string): string[] {
  const parts: string[] = [];
  let open: { name: string; tag: string }[] = [];
  let part = '';
  for (const token of html.split(/(<[^>]+>|\[AD\])/)) {
    if (token === '[AD]') {
      parts.push(part + open.map(({ name }) => `</${name}>`).reverse().join(''));
      part = open.map(({ tag }) => tag).join('');
      continue;
    }
    const match = /^<(\/?)([a-z][a-z0-9]*)/i.exec(token);
    const name = match?.[2].toLowerCase() || '';
    if (match?.[1]) {
      const index = open.findLastIndex((entry) => entry.name === name);
      if (index < 0) continue; // A closing tag that was never opened.
      open = open.slice(0, index);
    } else if (match && !VOID_TAGS.has(name) && !token.endsWith('/>')) {
      open.push({ name, tag: token });
    }
    part += token;
  }
  parts.push(part + open.map(({ name }) => `</${name}>`).reverse().join(''));
  return parts;
}

const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/&quot;/g, '"').trim();

/** The sections of an article, for its table of contents. */
export function headingsOf(html: string): { id: string; text: string }[] {
  const used = new Map<string, number>();
  return [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map(([, inner]) => {
    const text = plain(inner);
    const base = slugText(text) || 'section';
    const count = (used.get(base) || 0) + 1;
    used.set(base, count);
    return { id: count > 1 ? `${base}-${count}` : base, text };
  });
}

const attribute = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] || '';

/** Serves pictures in a fitting size, and loads them and videos only when needed. */
function improveMedia(html: string): string {
  return html
    .replace(/<img\b[^>]*>/g, (tag) => {
      const src = attribute(tag, 'src');
      if (!src.startsWith('/')) return tag;
      const avatar = attribute(tag, 'class').includes('avatar');
      const { props } = getImageProps({
        src, alt: '', width: avatar ? 96 : 1200, height: avatar ? 96 : 675, sizes: avatar ? undefined : '(max-width: 800px) 100vw, 740px',
      });
      const set = props.srcSet!.replace(/&/g, '&amp;');
      return `<img${avatar ? ' class="avatar"' : ''} src="${props.src.replace(/&/g, '&amp;')}" srcset="${set}"${props.sizes ? ` sizes="${props.sizes}"` : ''} width="${props.width}" height="${props.height}" alt="${attribute(tag, 'alt')}" loading="lazy" decoding="async">`;
    })
    .replace(/<iframe\b(?![^>]*\bloading=)/g, '<iframe loading="lazy"')
    .replaceAll('https://www.youtube.com/embed/', 'https://www.youtube-nocookie.com/embed/');
}

/** The HTML of an article or a list text, with section links and ads. */
export default function ArticleContent({ html }: { html: string }) {
  const headings = headingsOf(html);
  let index = 0;
  const parts = splitAtAds(improveMedia(html.replace(/<h2[^>]*>/g, () => `<h2 id="${headings[index++].id}">`)));
  return (
    <div className="prose-cj">
      {parts.map((part, position) => (
        <div key={position}>
          <div dangerouslySetInnerHTML={{ __html: part }} />
          {position < parts.length - 1 && <AdSlot className="my-10" />}
        </div>
      ))}
    </div>
  );
}
