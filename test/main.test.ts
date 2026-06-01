import { describe, expect, it } from 'vitest';
import { normalizeItem } from '../src/normalize-item.js';

describe('normalizeItem', () => {
    it('normalizes RAG Web Browser items into the Actor output shape', () => {
        const normalized = normalizeItem(
            {
                metadata: {
                    url: 'https://example.com/article',
                    title: 'Example article',
                    description: 'Metadata description',
                },
                searchResult: {
                    description: 'Search description',
                },
                markdown: '# Heading\n\nPage body',
            },
            0,
            'example topic',
        );

        expect(normalized).toEqual({
            id: 'https://example.com/article',
            platform: 'web',
            url: 'https://example.com/article',
            title: 'Example article',
            text: 'Search description Metadata description # Heading Page body',
            rawMarkdown: '# Heading\n\nPage body',
            author: null,
            authorUrl: null,
            publishedAt: null,
            engagementScore: 0,
            searchRank: 1,
        });
    });

    it('filters blocked source types unless the topic asks for them', () => {
        const redditItem = {
            metadata: {
                url: 'https://reddit.com/r/news/comments/abc',
                title: 'Discussion',
            },
            markdown: 'Thread text',
        };

        expect(normalizeItem(redditItem, 0, 'latest company news')).toBeNull();
        expect(normalizeItem(redditItem, 0, 'reddit latest company news')).toMatchObject({
            url: 'https://reddit.com/r/news/comments/abc',
        });
    });

    it('drops items without usable source URLs or text', () => {
        expect(normalizeItem({ markdown: 'No URL' }, 0, 'topic')).toBeNull();
        expect(normalizeItem({ metadata: { url: 'https://example.com' } }, 0, 'topic')).toBeNull();
    });

    it('caps long text and raw markdown fields', () => {
        const normalized = normalizeItem(
            {
                metadata: {
                    url: 'https://example.com/long',
                },
                markdown: 'a'.repeat(40000),
            },
            2,
            'topic',
        );

        expect(normalized?.text).toHaveLength(4000);
        expect(normalized?.rawMarkdown).toHaveLength(30000);
        expect(normalized?.searchRank).toBe(3);
    });
});
