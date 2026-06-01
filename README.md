## What does Catch Me Up do?

**Catch Me Up researches a topic on the live web** and returns a compact dataset of relevant pages, titles, URLs, extracted text, and source markdown. It delegates web search and page extraction to [Apify RAG Web Browser](https://apify.com/apify/rag-web-browser), then normalizes and filters the results into a predictable structure you can feed into reports, AI workflows, dashboards, or follow-up automations.

Run it with a topic such as `AI search regulation 2026` or `latest TypeScript 6 migration issues`. On the Apify platform, you also get API access, scheduling, monitoring, integrations, and proxy-backed execution for repeatable research jobs.

## Why use Catch Me Up?

Catch Me Up is useful when you need fresh source material before writing a brief, preparing for a meeting, monitoring market changes, or collecting citations for an internal knowledge workflow. Instead of manually searching, opening pages, and copying snippets, the Actor creates a consistent dataset with source URLs and extracted page text.

The Actor is intentionally narrow: it is not a general-purpose crawler. It focuses on taking one topic, finding recent or relevant pages through the web, and returning enough cleaned context for downstream summarization or review.

## How to use Catch Me Up

1. Open the Actor on Apify.
2. Go to the **Input** tab.
3. Enter the topic you want to research.
4. Choose the maximum number of normalized results to return.
5. Start the run.
6. Open the dataset to review the pages and download the output.

For local development, authenticate with Apify and run:

```bash
apify run
```

## Input

The Actor accepts a small JSON input. The same fields are available in the Apify Console Input tab.

```json
{
    "topic": "latest developments in carbon removal marketplaces",
    "maxResults": 5
}
```

`topic` is required and should be specific enough to guide the search. `maxResults` is optional, defaults to `5`, and is limited to the range `1` to `20`.

## Output

Each result is pushed to the default dataset as a normalized JSON object. You can download the dataset in various formats such as JSON, HTML, CSV, or Excel.

```json
{
    "id": "https://example.com/research-update",
    "platform": "web",
    "url": "https://example.com/research-update",
    "title": "Research update",
    "text": "Extracted description and page text...",
    "rawMarkdown": "# Research update\n\nFull extracted markdown...",
    "author": null,
    "authorUrl": null,
    "publishedAt": null,
    "engagementScore": 0,
    "searchRank": 1
}
```

## Data table

| Field         | Description                                          |
| ------------- | ---------------------------------------------------- |
| `searchRank`  | Position of the item in the raw search result order. |
| `title`       | Page title from metadata or search result data.      |
| `url`         | Source URL.                                          |
| `text`        | Compact extracted text capped for downstream use.    |
| `rawMarkdown` | Longer markdown extract when available.              |
| `platform`    | Always `web` for this Actor.                         |

## Pricing / Cost estimation

How much does it cost to research a topic? Cost depends mostly on the child RAG Web Browser run, page availability, retries, and selected result count. Small runs with 5 to 10 results are usually suitable for testing on the Apify free tier, but production monitoring jobs should be tested with your expected topic volume and schedule.

To reduce cost, keep `maxResults` close to what you actually need and avoid broad topics that require many pages to find useful context.

## Tips or Advanced options

Use precise topic phrases, product names, company names, or date ranges when freshness matters. If you need results from sites that are normally filtered out, include the site name in the topic, for example `reddit discussions about ...` or `YouTube interviews about ...`.

The Actor currently filters common low-signal sources such as YouTube, Reddit, and Medium unless the topic explicitly asks for them. This keeps most research datasets focused on article and documentation-style pages.

## FAQ, disclaimers, and support

Is this legal to use? You are responsible for using this Actor in a way that respects applicable laws, website terms, and data protection rules. Do not use it to collect personal or sensitive data unless you have a lawful basis and permission to do so.

Why are some pages missing? Search results change, pages can block extraction, and some dynamic sites are not suitable for raw HTTP scraping. Try a narrower topic or run again later if the web results are noisy.

For bugs, feature requests, or questions, use the Actor Issues tab on Apify. Custom output fields, source filters, and downstream summarization can be added for specialized workflows.
