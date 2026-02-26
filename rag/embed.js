// rag/embed.js — Generate embeddings for scraped SDNBVC content

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SCRAPED_FILE = path.join(__dirname, 'raw_data/scraped.json');
const OUTPUT_FILE = path.join(__dirname, '../vectorstore/sdnbvc_vectors.json');
const CHUNK_SIZE = 600;   // tokens ~= characters/4
const CHUNK_OVERLAP = 100;

function chunkText(text, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
    const words = text.split(' ');
    const chunks = [];
    let i = 0;
    while (i < words.length) {
        const chunk = words.slice(i, i + chunkSize).join(' ');
        if (chunk.trim().length > 50) chunks.push(chunk);
        i += chunkSize - overlap;
    }
    return chunks;
}

async function embedChunk(text, retries = 3) {
    for (let attempt = 0; attempt < retries; attempt++) {
        try {
            const res = await openai.embeddings.create({
                model: 'text-embedding-3-small',
                input: text.slice(0, 8000), // max safe length
            });
            return res.data[0].embedding;
        } catch (err) {
            console.error(`[RETRY ${attempt + 1}] ${err.message}`);
            await new Promise(r => setTimeout(r, 2000));
        }
    }
    return null;
}

async function main() {
    if (!fs.existsSync(SCRAPED_FILE)) {
        console.error('[ERROR] scraped.json not found. Run: node rag/scraper.js first');
        process.exit(1);
    }

    const pages = JSON.parse(fs.readFileSync(SCRAPED_FILE, 'utf-8'));
    const vectors = [];
    let total = 0;

    for (const page of pages) {
        const chunks = chunkText(page.text);
        console.log(`[INFO] Processing ${page.url} → ${chunks.length} chunks`);

        for (const chunk of chunks) {
            const embedding = await embedChunk(chunk);
            if (embedding) {
                vectors.push({ url: page.url, text: chunk, embedding });
                total++;
            }
            await new Promise(r => setTimeout(r, 200)); // rate limit
        }
    }

    const dir = path.dirname(OUTPUT_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(vectors, null, 2), 'utf-8');
    console.log(`[SUCCESS] ${total} chunks embedded → ${OUTPUT_FILE}`);
}

main();
