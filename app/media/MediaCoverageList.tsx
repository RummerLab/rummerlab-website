"use client";

import { useMemo, useState } from "react";
import { buttonClasses } from "@/components/layout/ButtonLink";
import { toAbsoluteHttpUrl } from "@/lib/external-url";
import { formatDate } from "@/lib/format-date";
import { DEFAULT_SCHOLAR_ID } from "@/lib/news";
import { getMediaSources, type MediaItem } from "@/types/media";
import { ArticleImage } from "./ArticleImage";
import { MediaSourceTags } from "./MediaSourceTags";

const DEFAULT_LIMIT = 100;

const MEDIA_TYPE_LABELS: Record<MediaItem["type"], string> = {
  article: "News article",
  interview: "Interview",
  podcast: "Podcast",
  press: "Press release",
};

type Props = {
  initialItems: MediaItem[];
  initialTotal: number;
  initialLimit?: number;
  initialOffset?: number;
};

export function MediaCoverageList(props: Props) {
  const { initialItems, initialTotal, initialLimit = DEFAULT_LIMIT, initialOffset = 0 } = props;

  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [total, setTotal] = useState<number>(initialTotal);
  const [limit, setLimit] = useState<number>(initialLimit);
  const [offset, setOffset] = useState<number>(initialOffset);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasLoadError, setHasLoadError] = useState(false);

  const hasMore = items.length < total;

  const itemsByYear = useMemo(() => {
    const sorted = items.toSorted(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
    const groups = new Map<number, MediaItem[]>();
    for (const item of sorted) {
      const year = new Date(item.date).getUTCFullYear();
      groups.set(year, [...(groups.get(year) ?? []), item]);
    }
    return [...groups];
  }, [items]);

  const handleLoadMore = async () => {
    if (!hasMore) return;
    if (isLoadingMore) return;

    setIsLoadingMore(true);
    setHasLoadError(false);
    try {
      const nextOffset = offset + limit;
      const response = await fetch(
        `/api/scholar/${encodeURIComponent(DEFAULT_SCHOLAR_ID)}/news?limit=${encodeURIComponent(
          String(limit)
        )}&offset=${encodeURIComponent(String(nextOffset))}`,
        { headers: { Accept: "application/json" } }
      );

      if (!response.ok) {
        setHasLoadError(true);
        return;
      }

      const data = (await response.json()) as {
        total?: number;
        limit?: number;
        offset?: number;
        media?: MediaItem[];
      };

      const newItems = Array.isArray(data.media) ? data.media : [];
      if (newItems.length === 0) {
        return;
      }

      setItems((prev) => [...prev, ...newItems]);
      setTotal(typeof data.total === "number" ? data.total : total);
      setLimit(typeof data.limit === "number" ? data.limit : limit);
      setOffset(typeof data.offset === "number" ? data.offset : nextOffset);
    } catch (error) {
      console.error("Could not load more media coverage:", error);
      setHasLoadError(true);
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <div>
      {itemsByYear.map(([year, yearItems]) => (
        <section
          key={year}
          aria-labelledby={`media-${year}`}
          className="grid gap-x-12 border-t border-gray-200 py-10 lg:grid-cols-[10rem_minmax(0,1fr)] dark:border-gray-800"
        >
          <h2
            id={`media-${year}`}
            className="h-fit text-3xl font-bold text-gray-900 lg:sticky lg:top-24 dark:text-white"
          >
            {year}
          </h2>
          <ul className="divide-y divide-gray-200 lg:-mt-6 dark:divide-gray-800">
            {yearItems.map((article) => {
              const safeUrl = toAbsoluteHttpUrl(article.url);

              return (
                <li key={`${article.source}-${article.title}`} className="py-7 last:pb-0">
                  <article className="flex flex-col gap-6 sm:flex-row">
                    <div className="min-w-0 flex-1">
                      <p className="text-gray-500 dark:text-gray-400">
                        {MEDIA_TYPE_LABELS[article.type]},{" "}
                        <time dateTime={new Date(article.date).toISOString()}>
                          {formatDate(article.date)}
                        </time>
                      </p>
                      <h3 className="mt-1.5 text-xl font-semibold text-gray-900 dark:text-gray-50">
                        {safeUrl ? (
                          <a
                            href={safeUrl}
                            className="transition-colors hover:text-lagoon-700 dark:hover:text-lagoon-300"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {article.title}
                            <span className="sr-only"> (opens in new tab)</span>
                          </a>
                        ) : (
                          article.title
                        )}
                      </h3>
                      <p className="mt-2 mb-4 line-clamp-3 max-w-[70ch] text-muted">
                        {article.description}
                      </p>
                      <MediaSourceTags outlets={getMediaSources(article)} />
                    </div>
                    {article.image && <ArticleImage image={article.image} />}
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {hasMore && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-gray-200 pt-8 dark:border-gray-800">
          <button
            type="button"
            className={buttonClasses("secondary", "cursor-pointer disabled:cursor-not-allowed disabled:opacity-60")}
            onClick={handleLoadMore}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? "Loading…" : "Load more"}
          </button>
          <p className="text-muted">
            Showing {items.length} of {total}
          </p>
          {hasLoadError && (
            <p role="alert" className="text-red-700 dark:text-red-400">
              Could not load more coverage. Please try again.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
