export type MediaSourceType =
    | 'The Conversation'
    | 'ABC News'
    | 'CNN'
    | 'Science Podcast'
    | 'Research Highlight'
    | 'The Guardian'
    | 'Other';

/** Sister / own sites that can surface a catalogue item via GET /api/media?site= */
export type MediaSite = 'rummerlab' | 'jodierummer' | 'physioshark';

export const MEDIA_SITES = [
    'rummerlab',
    'jodierummer',
    'physioshark',
] as const satisfies readonly MediaSite[];

export interface MediaSource {
    name: string;
    url?: string;
    sourceType?: MediaSourceType;
    title?: string;
}

export interface MediaItem {
    type: 'article' | 'interview' | 'podcast' | 'press';
    source: string;
    title: string;
    description: string;
    url?: string;
    date: string;
    sourceType: MediaSourceType;
    sources?: MediaSource[];
    /**
     * Where this item should appear. When omitted, defaults to rummerlab only
     * (full catalogue on rummerlab.com/media). Include sister site ids to opt
     * the item into GET /api/media?site=jodierummer|physioshark.
     */
    sites?: MediaSite[];
    image?: {
        url: string;
        alt: string;
    };
}

export const getMediaSites = (item: MediaItem): MediaSite[] => {
    if (item.sites && item.sites.length > 0) {
        return item.sites;
    }
    return ['rummerlab'];
};

export const isMediaVisibleOnSite = (item: MediaItem, site: MediaSite): boolean => {
    return getMediaSites(item).includes(site);
};

export const isMediaSite = (value: string): value is MediaSite => {
    return (MEDIA_SITES as readonly string[]).includes(value);
};

export const getMediaSources = (item: MediaItem): MediaSource[] => {
    const primary: MediaSource = {
        name: item.source,
        url: item.url,
        sourceType: item.sourceType,
        title: item.title,
    };

    const outlets = [primary, ...(item.sources ?? [])];
    const seenExact = new Set<string>();
    const seenNames = new Set<string>();

    // Keep same-name outlets when they have distinct URLs (e.g. Conversation language editions).
    // Drop duplicates that only repeat the outlet name without a new link.
    return outlets.filter((outlet) => {
        const url = outlet.url?.trim() || '';
        const exactKey = `${outlet.name}::${url}`;

        if (seenExact.has(exactKey)) {
            return false;
        }

        if (!url && seenNames.has(outlet.name)) {
            return false;
        }

        seenExact.add(exactKey);
        seenNames.add(outlet.name);
        return true;
    });
};

export interface RSSItem {
    title?: string;
    contentSnippet?: string;
    link?: string;
    pubDate?: string;
    content?: string;
    enclosure?: {
        url?: string;
        type?: string;
    };
    'media:content'?: {
        $: {
            url: string;
            type: string;
        };
    };
}
