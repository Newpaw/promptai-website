import Link from "next/link";
import Image from "next/image";
import type { Article } from "@/lib/articles";
import { articlePath } from "@/lib/articles";
import { formatDate } from "@/lib/url";
import { Card } from "@/components/ui";
import { isVideoUrl } from "@/lib/media-utils";

export function ArticleCard({ article, priority = false }: { article: Article; priority?: boolean }) {
  return (
    <Card className="overflow-hidden p-0">
      {article.coverImage ? (
        isVideoUrl(article.coverImage) ? (
          <video
            src={article.coverImage}
            className="aspect-video w-full bg-black object-cover opacity-86"
            preload="metadata"
            muted
            playsInline
          />
        ) : (
          <Link href={articlePath(article)} className="block overflow-hidden">
            <Image
              src={article.coverImage}
              alt={`Vizual k clanku: ${article.title}`}
              width={960}
              height={540}
              priority={priority}
              className="aspect-video w-full object-cover opacity-86 transition duration-500 hover:scale-[1.025]"
            />
          </Link>
        )
      ) : null}
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-white/52">
          <span>{article.category}</span>
          <span aria-hidden="true">/</span>
          <time dateTime={article.publishedAt || article.updatedAt}>
            {formatDate(article.publishedAt || article.updatedAt)}
          </time>
        </div>
        <h2 className="mt-3 font-display text-xl font-semibold leading-tight text-white">
          <Link href={articlePath(article)} className="hover:text-signal-cyan">
            {article.title}
          </Link>
        </h2>
        <p className="mt-3 text-sm leading-6 text-white/66">{article.excerpt}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {article.tags.slice(0, 3).map((tag) => (
            <Link
              key={tag}
              href={`/clanky?tag=${encodeURIComponent(tag)}`}
              className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/62 hover:border-signal-cyan/50 hover:text-white"
            >
              {tag}
            </Link>
          ))}
        </div>
      </div>
    </Card>
  );
}
