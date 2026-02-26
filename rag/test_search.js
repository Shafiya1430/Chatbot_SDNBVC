// rag/test_search.js
const { search } = require('./search');

async function main() {
    const query = process.argv[2] || "BCA eligibility criteria";
    console.log(`\n🔍 Searching for: "${query}"`);
    const results = await search(query);

    if (results.length === 0) {
        console.log("❌ No relevant information found.");
    } else {
        results.forEach((r, i) => {
            console.log(`\n--- Result ${i + 1} (Score: ${r.score?.toFixed(3) || 'N/A'}) from ${r.source} ---`);
            console.log(r.text);
        });
    }
}

main().catch(console.error);
