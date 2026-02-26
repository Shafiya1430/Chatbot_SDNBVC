// rag/local_scraper.js - Extract text from local frontend HTML files
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const RAW_DIR = path.join(__dirname, '../vectorstore/raw');
const FRONTEND_DIR = path.join(__dirname, '../frontend');

const FILES = [
    'index.html',
    'about.html',
    'admission.html',
    'courses.html',
    'research.html',
    'placement.html',
    'contact.html'
];

if (!fs.existsSync(RAW_DIR)) fs.mkdirSync(RAW_DIR, { recursive: true });

FILES.forEach(file => {
    const filePath = path.join(FRONTEND_DIR, file);
    if (!fs.existsSync(filePath)) {
        console.warn(`[SKIP] ${file} not found`);
        return;
    }

    const html = fs.readFileSync(filePath, 'utf8');
    const $ = cheerio.load(html);

    // Remove scripts, styles, header, footer
    $('script, style, header, nav, footer, .top-strip, .announcement-bar').remove();

    let text = '';
    // Extract from main content areas
    $('section, .container, main, article').each((_, el) => {
        $(el).find('h1, h2, h3, h4, p, li, td, th').each((__, child) => {
            const t = $(child).text().trim();
            if (t.length > 5) {
                text += t + '\n';
            }
        });
    });

    // Specific handling for tables (like eligibility)
    $('table').each((_, table) => {
        $(table).find('tr').each((__, tr) => {
            const rowData = [];
            $(tr).find('td, th').each((___, cell) => {
                rowData.push($(cell).text().trim());
            });
            if (rowData.length > 0) {
                text += `Table Data: ${rowData.join(' | ')}\n`;
            }
        });
    });

    if (text.length > 100) {
        const outPath = path.join(RAW_DIR, `local_${file.replace('.html', '')}.txt`);
        fs.writeFileSync(outPath, `SOURCE: Local ${file}\n\n${text}`, 'utf8');
        console.log(`[SAVED] ${file} -> ${outPath}`);
    }
});

console.log('Local scraping complete.');
