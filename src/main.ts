import { setTimeout } from 'node:timers/promises';

import { Actor, log } from 'apify';
import { ApifyClient } from 'apify-client';

import { normalizeItem, type RawRagItem } from './normalize-item.js';
import { createRagWebBrowserInput } from './rag-web-browser-input.js';

await Actor.main(async () => {
    try {
        Actor.on('aborting', async () => {
            log.warning('Actor run is aborting, exiting after state persistence grace period');
            await setTimeout(1000);
            await Actor.exit();
        });

        const input = await Actor.getInput<{
            topic?: string;
            maxResults?: number;
        }>();

        const topic = input?.topic?.trim();

        if (!topic) {
            throw new Error('Input field "topic" is required.');
        }

        const maxResults = Math.min(Math.max(input?.maxResults ?? 5, 1), 20);

        const env = Actor.getEnv();
        const token = process.env.APIFY_TOKEN ?? env.token ?? undefined;
        const client = new ApifyClient({ token });

        log.info('Input validated', { topic, maxResults });

        let items: RawRagItem[] = [];

        try {
            const ragMaxResults = Math.max(maxResults * 2, 10);

            const run = await client
                .actor('apify/rag-web-browser')
                .call(createRagWebBrowserInput(topic, ragMaxResults), {
                    memory: 4096,
                });

            const result = await client.dataset(run.defaultDatasetId).listItems();
            items = result.items as RawRagItem[];

            log.info(`Received ${items.length} raw items from RAG Web Browser`);
        } catch (error) {
            log.exception(error as Error, 'RAG Web Browser call failed');
            throw error;
        }

        const seenUrls = new Set<string>();
        const normalizedItems = [];

        for (let i = 0; i < items.length; i++) {
            const normalized = normalizeItem(items[i], i, topic);

            if (!normalized) continue;
            if (seenUrls.has(normalized.url)) continue;

            seenUrls.add(normalized.url);
            normalizedItems.push(normalized);

            if (normalizedItems.length >= maxResults) break;
        }

        await Actor.pushData(normalizedItems);

        log.info(`Pushed ${normalizedItems.length} normalized items`);
    } catch (error) {
        log.error('Actor failed', { error });
        throw error;
    }
});
