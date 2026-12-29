import Image from 'next/image';
import Link from 'next/link';
import { articleCategory, articleHref, isoDate, type Article } from '@/lib/content';

/** "feature" puts the picture beside the text on larger screens. */
export default function ArticleCard({ article, feature, heading: Heading = 'h3' }: { article: Article; feature?: boolean; heading?: 'h2' | 'h3' }) {
  return (
    <article className="h-full">
      <Link href={articleHref(article)} prefetch={false} className={`group grid h-full content-start gap-4 ${feature ? 'lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-10' : ''}`}>
        <div className="relative aspect-video overflow-hidden rounded-box bg-card ring-1 ring-white/8 transition-shadow group-hover:ring-2 group-hover:ring-lime">
          <Image src={article.coverImage} alt="" fill priority={feature} sizes={feature ? '(max-width: 768px) 100vw, 760px' : '(max-width: 768px) 100vw, 440px'} className="object-cover" />
        </div>
        <div>
          <p className="text-sm text-soft">
            <span className="font-semibold text-lime">{articleCategory(article)}</span>
            <span aria-hidden className="mx-2 text-mute">/</span>
            <time dateTime={isoDate(article.date)}>{article.date}</time>
          </p>
          <Heading className={`display mt-2 transition-colors group-hover:text-lime ${feature ? 'text-2xl md:text-3xl lg:text-[2.25rem]' : 'text-lg leading-snug'}`}>{article.title}</Heading>
          <p className={`mt-2 text-[0.9375rem] text-soft ${feature ? 'md:mt-4 md:text-lg' : 'line-clamp-2'}`}>{article.excerpt}</p>
          {feature && <p className="mt-4 text-sm text-mute">{article.author}, {article.readTime}</p>}
        </div>
      </Link>
    </article>
  );
}
