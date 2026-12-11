import { getPermalink } from '#/utils/permalinks';

export interface NewsItem {
  /** ISO date (YYYY-MM-DD) the news was announced. */
  date: string;
  text: string;
  /** Optional link to the related page. */
  href?: string;
}

/**
 * Announcements shown on the home page. Add new entries anywhere: they are
 * sorted newest first, and the most recent one is also shown in the top banner.
 */
const news: NewsItem[] = [
  {
    date: '2026-12-11',
    text: 'The call for Doctoral Consortium papers is now available',
    href: getPermalink('/calls/doctoral-consortium')
  },
  {
    date: '2026-11-23',
    text: 'The call for PhD Award applications is now available',
    href: getPermalink('/calls/phd-award')
  },
  {
    date: '2026-11-23',
    text: 'The call for forum papers and tool demonstrations is now available',
    href: getPermalink('/calls/forum')
  },
  {
    date: '2026-11-20',
    text: 'The call for tutorials is now available',
    href: getPermalink('/calls/tutorials')
  },
  {
    date: '2026-11-18',
    text: 'The call for journal-first papers is now available',
    href: getPermalink('/calls/journal-first')
  },
  {
    date: '2026-11-16',
    text: 'Workshop notification date extended to 20 November 2026',
    href: getPermalink('/calls/workshops')
  },
  {
    date: '2026-10-21',
    text: 'Important! New LNCS template.',
    href: 'https://www.overleaf.com/latex/templates/springer-nature-lecture-notes-in-computer-science/kzwwpvhwnvfj'
  },
  {
    date: '2026-10-08',
    text: 'The call for workshops is now available',
    href: getPermalink('/calls/workshops')
  },
  {
    date: '2026-09-10',
    text: 'The call for papers is now available',
    href: getPermalink('/calls/papers')
  }
];

export const sortedNews = [...news].sort((a, b) => b.date.localeCompare(a.date));

export const latestNews: NewsItem | undefined = sortedNews[0];

const newsDateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC'
});

/** Formats an ISO date as "D Month YYYY" (e.g. 19 March 2027), the date format used across the site. */
export const formatNewsDate = (date: string) => newsDateFormat.format(new Date(`${date}T00:00:00Z`));
