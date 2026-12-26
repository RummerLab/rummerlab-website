import { readFileSync } from 'node:fs';

const team = JSON.parse(readFileSync(new URL('./data/team.json', import.meta.url), 'utf8'));

/** The newest review date on the team page. */
const teamLastReviewed = team
    .map((member) => member.lastReviewed)
    .filter(Boolean)
    .sort()
    .at(-1);

/** Pages with a real "last changed" date. The rest leave it out, so search engines can trust it. */
const LAST_MODIFIED = {
    '/team': teamLastReviewed,
};

const sitemapConfig = {
    siteUrl: process.env.SITE_URL || 'https://rummerlab.com',
    generateRobotsTxt: true,
    generateIndexSitemap: false,
    autoLastmod: false,
    transform: async (config, path) => ({
        loc: path,
        changefreq: config.changefreq,
        priority: config.priority,
        lastmod: LAST_MODIFIED[path],
        alternateRefs: config.alternateRefs ?? [],
    }),
};

export default sitemapConfig;
