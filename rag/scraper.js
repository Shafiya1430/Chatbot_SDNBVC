// rag/scraper.js — Web scraper for SDNBVC official website
// Usage: node rag/scraper.js

const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const URLS = [
    { url: 'https://www.sdnbvc.edu.in/', label: 'home' },
    { url: 'https://www.sdnbvc.edu.in/about-us/', label: 'about' },
    { url: 'https://www.sdnbvc.edu.in/programmes-offered/', label: 'programmes' },
    { url: 'https://www.sdnbvc.edu.in/placement/', label: 'placement' },
    { url: 'https://www.sdnbvc.edu.in/controller-of-examination/', label: 'examination' },
    { url: 'https://www.sdnbvc.edu.in/research/', label: 'research' },
    { url: 'https://www.sdnbvc.edu.in/school-of-basic-sciences/', label: 'basic_sciences' },
    { url: 'https://www.sdnbvc.edu.in/computational-sciences/', label: 'computational_sciences' },
    { url: 'https://www.sdnbvc.edu.in/school-of-commerce/', label: 'commerce' },
    { url: 'https://www.sdnbvc.edu.in/school-of-management-studies/', label: 'management' },
    { url: 'https://www.sdnbvc.edu.in/school-of-vocational-studies/', label: 'vocational' },
];

// Elements to remove before extracting text
const REMOVE_SELECTORS = [
    'script', 'style', 'noscript', 'iframe',
    'header', 'nav', '.navbar', '.header', '#header', '.top-bar', '.top-strip',
    'footer', '.footer', '#footer', '.footer-bottom',
    '.cookie-bar', '.cookie-notice', '.popup', '.modal',
    '.breadcrumb', '.social-icons', '.share-buttons',
    '.advertisement', '.ad', '.sidebar-ad',
    'img', 'figure', 'figcaption', 'svg',
    '.slider', '.carousel', '.banner',
];

async function scrapeUrl(url, label) {
    console.log(`[SCRAPING] ${label}: ${url}`);
    try {
        const { data } = await axios.get(url, {
            timeout: 20000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (SDNBVC-RAG-Bot/2.0)',
                'Accept-Language': 'en-US,en;q=0.9',
            },
        });

        const $ = cheerio.load(data);

        // Remove unwanted elements
        REMOVE_SELECTORS.forEach(sel => $(sel).remove());

        // Extract text from content-bearing elements
        let text = '';
        $('main, article, section, .content, .entry-content, #content, .page-content, body')
            .first()
            .find('h1, h2, h3, h4, h5, p, li, td, th, dt, dd, span, div')
            .each((_, el) => {
                const t = $(el).clone().children().remove().end().text().trim();
                if (t.length > 20) {
                    const tag = el.name || 'div';
                    if (/^h[1-5]$/.test(tag)) {
                        text += '\n\n## ' + t + '\n';
                    } else {
                        text += t + '\n';
                    }
                }
            });

        // Clean up whitespace
        text = text
            .replace(/[ \t]+/g, ' ')
            .replace(/\n{4,}/g, '\n\n\n')
            .trim();

        if (text.length < 100) {
            console.warn(`[WARN] Very little content extracted from ${url}`);
        }

        return { url, label, text, charCount: text.length };
    } catch (err) {
        console.error(`[ERROR] Failed to scrape ${url}: ${err.message}`);
        return { url, label, text: '', charCount: 0, error: err.message };
    }
}

async function main() {
    // Ensure output directory exists
    const rawDir = path.join(__dirname, '../vectorstore/raw');
    if (!fs.existsSync(rawDir)) fs.mkdirSync(rawDir, { recursive: true });

    const results = [];

    // Scrape sequentially to be polite to the server
    for (const { url, label } of URLS) {
        const result = await scrapeUrl(url, label);
        results.push(result);

        if (result.text.length > 0) {
            const outPath = path.join(rawDir, `${label}.txt`);
            fs.writeFileSync(outPath, `URL: ${url}\n\n${result.text}`, 'utf8');
            console.log(`  ✓ Saved ${result.charCount} chars → vectorstore/raw/${label}.txt`);
        } else {
            console.warn(`  ✗ Skipped ${label} (no content)`);
        }

        // Polite crawl delay
        await new Promise(r => setTimeout(r, 1500));
    }

    // Save manifest
    const manifest = results.map(r => ({
        label: r.label, url: r.url, chars: r.charCount, error: r.error || null,
    }));
    fs.writeFileSync(
        path.join(rawDir, '_manifest.json'),
        JSON.stringify(manifest, null, 2),
        'utf8'
    );

    const success = results.filter(r => r.charCount > 0).length;
    console.log(`\n✅ Scraping complete: ${success}/${URLS.length} pages scraped successfully.`);
    console.log(`📁 Raw text files saved to: vectorstore/raw/`);
    console.log(`\nNext step: python rag/embed.py`);
}

main().catch(console.error);
