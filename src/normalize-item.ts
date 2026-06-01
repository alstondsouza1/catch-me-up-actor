export type RawRagItem = {
    metadata?: {
        url?: string;
        title?: string;
        description?: string;
    };
    searchResult?: {
        url?: string;
        title?: string;
        description?: string;
    };
    markdown?: string;
};

export type NormalizedItem = {
    id: string;
    platform: 'web';
    url: string;
    title: string | null;
    text: string;
    rawMarkdown: string | null;
    author: null;
    authorUrl: null;
    publishedAt: null;
    engagementScore: number;
    searchRank: number;
};

const BLOCKED_SITES = [
    { domain: 'youtube.com', topicTerms: ['youtube', 'youtube.com'] },
    { domain: 'reddit.com', topicTerms: ['reddit', 'reddit.com'] },
    { domain: 'medium.com', topicTerms: ['medium', 'medium.com'] },
];

function compactText(parts: (string | undefined)[]): string {
    return parts
        .filter((part): part is string => Boolean(part))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function normalizeItem(item: RawRagItem, index: number, topic: string): NormalizedItem | null {
    const url = item.metadata?.url ?? item.searchResult?.url;

    if (!url) return null;

    const lowerUrl = url.toLowerCase();
    const lowerTopic = topic.toLowerCase();
    const matchingBlockedSite = BLOCKED_SITES.find((site) => lowerUrl.includes(site.domain));
    const topicAsksForBlockedSite = matchingBlockedSite?.topicTerms.some((term) => lowerTopic.includes(term)) ?? false;

    if (matchingBlockedSite && !topicAsksForBlockedSite) return null;

    const title = item.metadata?.title ?? item.searchResult?.title ?? null;
    const text = compactText([item.searchResult?.description, item.metadata?.description, item.markdown]).slice(
        0,
        4000,
    );
    const rawMarkdown = item.markdown ? item.markdown.slice(0, 30000) : null;

    if (!text && !rawMarkdown) return null;

    return {
        id: url,
        platform: 'web',
        url,
        title,
        text,
        rawMarkdown,
        author: null,
        authorUrl: null,
        publishedAt: null,
        engagementScore: 0,
        searchRank: index + 1,
    };
}
