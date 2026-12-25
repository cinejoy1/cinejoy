import { AdsterraAd } from './AdsterraAd';

const AD_KEY_300x250 = '8162f7b8c34974f34a974b6e7ecfc56c';
const VOID_TAGS = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/**
 * Splits article HTML at its [AD] markers. A marker usually sits inside an open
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

export default function ArticleContent({ content }: { content: string }) {
  const parts = splitAtAds(content);
  return (
    <div className="article-content">
      {parts.map((part, index) => (
        <div key={index}>
          <div dangerouslySetInnerHTML={{ __html: part }} />
          {index < parts.length - 1 && (
            <div className="my-8 flex flex-col items-center">
              <div className="bg-[#0A0E14] rounded-xl border border-white/5 p-3 max-w-[300px]">
                <div className="text-[8px] text-gray-500 uppercase tracking-widest mb-2 text-center">— Sponsored Content —</div>
                <AdsterraAd adKey={AD_KEY_300x250} width={300} height={250} />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
