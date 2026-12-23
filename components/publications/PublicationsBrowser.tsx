'use client';

import { useDeferredValue, useMemo, useState, type ChangeEvent } from 'react';
import { FiSearch } from 'react-icons/fi';
import { buttonClasses } from '@/components/layout/ButtonLink';
import { PaperRow } from '@/components/publications/PaperRow';
import { resolvePaperMetrics, type PaperMetrics as PaperMetricsData } from '@/lib/paper-metrics';
import { getPaperSearchText, matchesPaperQuery } from '@/lib/paper-search';
import type { Paper } from '@/lib/paper-shared';
import { cn } from '@/lib/utils';
import './publications-browser.css';

interface PublicationsBrowserProps {
  papers: Paper[];
  metricsByDoi: Record<string, PaperMetricsData>;
}

interface YearFilterOption {
  id: string;
  label: string;
  /** Inclusive year range; omitted for "all". */
  minYear?: number;
  maxYear?: number;
}

/** Years at or above this stay as individual filter chips; older years group by decade. */
const RECENT_YEAR_FLOOR = 2020;

const buildYearFilters = (paperYears: number[]): YearFilterOption[] => {
  const unique = Array.from(new Set(paperYears)).sort((a, b) => b - a);
  const recent = unique.filter((year) => year >= RECENT_YEAR_FLOOR);
  const older = unique.filter((year) => year < RECENT_YEAR_FLOOR);

  const decadeRanges = new Map<number, { min: number; max: number }>();
  for (const year of older) {
    const decadeStart = Math.floor(year / 10) * 10;
    const existing = decadeRanges.get(decadeStart);
    if (existing) {
      existing.min = Math.min(existing.min, year);
      existing.max = Math.max(existing.max, year);
    } else {
      decadeRanges.set(decadeStart, { min: year, max: year });
    }
  }

  const decades = [...decadeRanges.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([, range]) => ({
      id: `${range.min}-${range.max}`,
      label: `${range.min}–${range.max}`,
      minYear: range.min,
      maxYear: range.max,
    }));

  return [
    { id: 'all', label: 'All Years' },
    ...recent.map((year) => ({
      id: String(year),
      label: String(year),
      minYear: year,
      maxYear: year,
    })),
    ...decades,
  ];
};

const paperMatchesFilter = (paper: Paper, filter: YearFilterOption): boolean => {
  if (filter.id === 'all') return true;
  if (paper.year == null || filter.minYear == null || filter.maxYear == null) return false;
  return paper.year >= filter.minYear && paper.year <= filter.maxYear;
};

export const PublicationsBrowser = ({ papers, metricsByDoi }: PublicationsBrowserProps) => {
  const [selectedFilterId, setSelectedFilterId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const searchTexts = useMemo(
    () => new Map(papers.map((paper) => [paper.filename, getPaperSearchText(paper)])),
    [papers],
  );

  const yearFilters = useMemo(() => {
    const years = papers
      .map((paper) => paper.year)
      .filter((year): year is number => year != null);
    return buildYearFilters(years);
  }, [papers]);

  const activeFilter = useMemo(
    () => yearFilters.find((filter) => filter.id === selectedFilterId) ?? yearFilters[0],
    [yearFilters, selectedFilterId],
  );

  const filtered = useMemo(
    () =>
      papers.filter(
        (paper) =>
          paperMatchesFilter(paper, activeFilter) &&
          matchesPaperQuery(searchTexts.get(paper.filename) ?? '', deferredQuery),
      ),
    [papers, activeFilter, searchTexts, deferredQuery],
  );

  const byYear = useMemo(() => {
    const groups = new Map<number, Paper[]>();
    for (const paper of filtered) {
      const year = paper.year ?? 0;
      const list = groups.get(year) ?? [];
      list.push(paper);
      groups.set(year, list);
    }
    return [...groups.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([year, yearPapers]) => ({ year, papers: yearPapers }));
  }, [filtered]);

  const handleFilterClick = (filterId: string) => {
    setSelectedFilterId(filterId);
  };

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleClearFilters = () => {
    setQuery('');
    setSelectedFilterId('all');
  };

  return (
    <section aria-label="Journal articles">
      <div className="space-y-5 pb-10">
        <div className="relative max-w-xl">
          <label htmlFor="publication-search" className="mb-2 block font-semibold text-gray-900 dark:text-white">
            Search publications
          </label>
          <FiSearch
            className="pointer-events-none absolute bottom-3.5 left-4 h-5 w-5 text-gray-500 dark:text-gray-400"
            aria-hidden="true"
          />
          <input
            id="publication-search"
            type="search"
            value={query}
            onChange={handleQueryChange}
            autoComplete="off"
            placeholder="Title, author or journal"
            className="h-12 w-full rounded-lg border border-gray-400 bg-white pr-4 pl-12 text-gray-900 placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400"
          />
        </div>

        <div role="group" aria-label="Filter by year" className="flex flex-wrap gap-2">
          {yearFilters.map((filter) => {
            const isActive = selectedFilterId === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => handleFilterClick(filter.id)}
                aria-pressed={isActive}
                className={cn(
                  'min-h-10 cursor-pointer rounded-lg px-4 font-medium tabular-nums transition-colors',
                  isActive
                    ? 'bg-lagoon-600 text-white'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800',
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <p className="text-muted" aria-live="polite">
          {filtered.length === papers.length
            ? `${papers.length} journal articles`
            : `${filtered.length} of ${papers.length} journal articles`}
        </p>
      </div>

      {filtered.length === 0 && (
        <div className="border-t border-gray-200 py-14 dark:border-gray-800">
          <p className="text-lg text-gray-900 dark:text-white">No publications match your search.</p>
          <button
            type="button"
            onClick={handleClearFilters}
            className={buttonClasses('secondary', 'mt-5 cursor-pointer')}
          >
            Clear search and filters
          </button>
        </div>
      )}

      {byYear.map((group, groupIndex) => (
        <div
          key={group.year || 'unknown'}
          className={cn(
            'grid gap-x-12 border-t border-gray-200 py-10 lg:grid-cols-[10rem_minmax(0,1fr)] dark:border-gray-800',
            groupIndex >= 1 && 'deferred-year-group',
          )}
          // About 10rem a paper, so the scrollbar barely moves when a group first renders.
          style={{ containIntrinsicBlockSize: `auto ${group.papers.length * 10 + 5}rem` }}
        >
          <h2 className="h-fit text-3xl font-bold text-gray-900 lg:sticky lg:top-24 dark:text-white">
            {group.year || 'Undated'}
          </h2>
          <ul className="divide-y divide-gray-200 lg:-mt-7 dark:divide-gray-800">
            {group.papers.map((paper) => (
              <li key={paper.filename} className="py-7 last:pb-0">
                <PaperRow
                  paper={paper}
                  metrics={resolvePaperMetrics(
                    metricsByDoi,
                    paper.doi,
                    paper.scholar_citations ?? 0,
                  )}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
};
