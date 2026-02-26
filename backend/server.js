// backend/server.js — SDNBVC RAG Chatbot Backend v2.0
// LLM: Groq (llama3-8b-8192) — Free API
// Embeddings: Python sentence-transformers (local, free)
// RAG: JSON vector store with cosine similarity

'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const { search } = require('../rag/search');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ── Groq API Call ──────────────────────────────────────────────────────────────
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.1-8b-instant';

async function callGroq(messages, maxTokens = 600) {
    const key = process.env.GROQ_API_KEY;
    if (!key || key === 'your_groq_api_key_here') {
        throw new Error('GROQ_API_KEY not configured');
    }
    const { data } = await axios.post(
        GROQ_API_URL,
        { model: GROQ_MODEL, messages, temperature: 0.2, max_tokens: maxTokens },  // Lower temp for more consistency
        {
            headers: {
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json',
            },
            timeout: 30000,
        }
    );
    return data.choices[0].message.content;
}

// ── System Prompt ──────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are the official AI Assistant of SDNB Vaishnav College for Women (Autonomous), Chennai.
Your expertise covers all aspects of the institution including academics, admissions, placements, facilities, and student services.

RESPONSE GUIDELINES:
✓ Authority: Answer with full confidence using provided context. Assert facts directly without qualifiers like "seems," "appears," or "might."
✓ Professionalism: Use formal, authoritative language appropriate for an educational institution.
✓ Structure: Organize information logically with clear sections, headers, or bullet points.
✓ Completeness: Provide comprehensive answers drawing from all available context.
✓ Accuracy: Quote exact information (programs, fees, eligibility, contact details) directly from context.
✓ Clarity: Avoid unnecessary hedging. When you have information, present it confidently.

FORMATTING:
- Use **bold** for program names, key terms, and important details
- Use bullet points for lists of programs, facilities, or requirements
- Use numbered lists for step-by-step processes (admission, application)
- Include relevant contact details: 📞 044-2836 1363 or 📧 principal@sdnbvc.edu.in or 🌐 www.sdnbvc.edu.in

TONE:
- Professional and authoritative
- Informative and comprehensive
- Warm but formal
- Avoid "However," "But," "Unfortunately" - instead use direct statements

SCOPE:
- Answer about: academics, programs, admissions, eligibility, fees, placement, facilities, departments, contact details
- For missing context: Refer to official website or call admission office
- Always use official college name: SDNB Vaishnav College for Women (SDNBVC)`;

// ── Session Store (Multi-turn Course Guidance) ─────────────────────────────────
const sessions = new Map();

function getSession(id) {
    if (!sessions.has(id)) {
        sessions.set(id, { step: 0, data: {} });
        setTimeout(() => sessions.delete(id), 30 * 60 * 1000);
    }
    return sessions.get(id);
}

// ── Course Guidance ────────────────────────────────────────────────────────────
const GUIDANCE_TRIGGERS = [
    /which course should i|what course should i|help me choose|suggest.*course for me/i,
    /career guidance|which program should i|what program should i/i,
    /i (can't|cannot|don't|do not) know|confused|undecided|guide me/i,
    /after 12th|after hsc|after class 12/i,
    /career interest|career goal|career path for me/i,
    /suited for me|right for me|best option for me/i,
    /i studied.*and want|my interest is|my stream is/i,
];

function isCourseGuidanceQuery(q) {
    // Only trigger guidance if explicitly asking for personal help, not just asking about courses
    const isGuidanceQuery = GUIDANCE_TRIGGERS.some(p => p.test(q));
    const isJustAsking = /^(what|which|how|does|is|can|tell me about|list|show me)/i.test(q) && !GUIDANCE_TRIGGERS.some(p => p.test(q));
    return isGuidanceQuery && !isJustAsking;
}

function detectStream(text) {
    if (/science|pcm|pcb|biology|physics|chemistry|maths|mathematics/i.test(text)) return 'science';
    if (/commerce|accounts|accountancy|business studies/i.test(text)) return 'commerce';
    if (/arts|humanities|literature|history|geography|economics/i.test(text)) return 'arts';
    return null;
}

function detectCareerGoal(text) {
    if (/it|software|tech|computer|data|ai|artificial intelligence|machine learning|coding|programming/i.test(text)) return 'it';
    if (/government|civil services|ssc|bank|ias|ips|tnpsc/i.test(text)) return 'government';
    if (/business|entrepreneur|management|mba|startup/i.test(text)) return 'business';
    if (/research|higher studies|pg|phd|masters/i.test(text)) return 'research';
    if (/finance|accounting|audit|ca|cma|cs|tax/i.test(text)) return 'finance';
    if (/health|nutrition|dietitian|hospital|clinical/i.test(text)) return 'health';
    return 'general';
}

const COURSE_MAP = {
    science: {
        it: ['B.Sc. Computer Science', 'B.Sc. CS with Artificial Intelligence', 'B.Sc. CS with Data Science', 'B.Sc. CS with Cognitive Systems', 'B.Sc. CS with Cyber Security', 'B.C.A.'],
        government: ['B.Sc. Mathematics', 'B.Sc. Statistics', 'B.Sc. Physics', 'B.Sc. Chemistry'],
        research: ['B.Sc. Plant Biology & Biotechnology', 'B.Sc. Psychology', 'B.Sc. Mathematics', 'B.Sc. Chemistry'],
        health: ['B.Sc. Home Science - Clinical Nutrition & Dietetics', 'B.Sc. Plant Biology & Biotechnology', 'B.Sc. Psychology'],
        general: ['B.Sc. Computer Science', 'B.Sc. Mathematics', 'B.Sc. Physics', 'B.Sc. Chemistry'],
    },
    commerce: {
        it: ['B.Com Computer Application', 'B.Com Information System Management', 'B.Com Fintech & AI', 'B.C.A.'],
        finance: ['B.Com Accounting & Finance', 'B.Com Professional Accounting', 'B.Com General', 'B.Com Corporate Secretaryship'],
        business: ['B.B.A.', 'B.B.A. Digital Marketing & Business Analytics', 'B.Com Banking & Insurance Management', 'B.Com Investment Banking'],
        general: ['B.Com General', 'B.B.A.', 'B.Com Accounting & Finance'],
        government: ['B.Com General', 'B.Com Accounting & Finance', 'B.B.A.'],
    },
    arts: {
        general: ['B.A. English', 'B.A. Economics', 'B.A. History & Tourism', 'B.B.A.', 'B.Sc. Psychology'],
        business: ['B.B.A.', 'B.B.A. Digital Marketing & Business Analytics', 'B.A. Economics'],
        research: ['B.A. English', 'B.A. Economics', 'M.A. English', 'M.A. Economics'],
        government: ['B.A. Economics', 'B.A. History & Tourism', 'B.A. English'],
    },
};

// ── Verified Answers (Specific Question-Answer Pairs) ─────────────────────────
const VERIFIED_ANSWERS = {
    "who are you": "I am the official SDNBVC AI Assistant, designed to provide accurate and helpful information about SDNB Vaishnav College for Women. I can assist you with admissions, course details, campus facilities, and more!",
    "is admission open": "Yes, admissions for the academic year **2025-2026** are currently **OPEN**. You can start your application process through the [Apply Online](https://www.sdnbvc.edu.in/admissions/) section on our website.",
    "how to contact": "You can reach SDNBVC through the following channels:\n• 📞 **Phone:** 044-2836 1363\n• 📧 **Email:** principal@sdnbvc.edu.in\n• 🏢 **Office Hours:** 9:00 AM to 4:00 PM (Monday to Saturday)",
    "where is the college": "SDNB Vaishnav College for Women is located at **Chromepet, Chennai - 600 044, Tamil Nadu, India**. It is conveniently located near the Chromepet Railway Station.",
    "fees structure": "The fee structure varies by programme. For **Aided courses**, fees are nominal as per Government norms (approx. ₹3,000-₹5,000/year). For **Self-financed courses** like B.C.A. and B.Com, fees range between ₹50,000 to ₹70,000 for the entire 3-year duration. Please contact the admission office for a detailed fee breakdown.",
};

const CAREER_OUTCOMES = {
    it: 'IT companies (TCS, Infosys, Wipro, Amazon, etc.); Software Developer, Data Analyst, AI Engineer',
    government: 'TNPSC, SSC, Banking exams; Government sector roles',
    business: 'MBA entrance, Management trainee, Entrepreneurship, Corporate analyst',
    finance: 'CA/CMA/CS foundation, Banking, Auditing, Finance analyst',
    research: 'PG/PhD research, CSIR, UGC fellowship, Teaching',
    health: 'Hospitals, Nutrition consultancy, Clinical Dietitian, Wellness centres',
    general: 'Multiple career paths in industry, government, and further education',
};

function runCourseGuidance(session, message) {
    const { step, data } = session;

    if (step === 0) {
        session.step = 1;
        return {
            answer: `🎓 I'd love to help you find the right course at SDNBVC!\n\nFirst, **which stream did you study in Class 12?**\n\n• 🔬 Science (PCM / PCB)\n• 📊 Commerce\n• 📚 Arts / Humanities`,
            sources: [], isGuidance: true,
        };
    }

    if (step === 1) {
        const stream = detectStream(message);
        if (!stream) {
            return {
                answer: `Please tell me your Class 12 stream:\n• **Science** (PCM / PCB)\n• **Commerce**\n• **Arts / Humanities**`,
                sources: [], isGuidance: true,
            };
        }
        data.stream = stream;
        session.step = 2;
        const streamLabel = stream.charAt(0).toUpperCase() + stream.slice(1);
        return {
            answer: `Great! You studied **${streamLabel}**. 💡\n\nWhat is your **career interest**?\n\n• 💻 IT / Software / Data Science / AI\n• 🏛️ Government Job / Civil Services / Banking\n• 🏢 Business / Management / MBA\n• 🔬 Research / Higher Studies (PG / PhD)\n• 💰 Finance / Accounting / CA / CS / CMA\n• 🏥 Health / Nutrition / Clinical (Science only)`,
            sources: [], isGuidance: true,
        };
    }

    if (step === 2) {
        data.career = detectCareerGoal(message);
        data.careerRaw = message;
        session.step = 3;
        return {
            answer: `Perfect! One last question — do you plan to continue with **higher studies (PG/PhD)** after UG?\n\n• ✅ Yes, I want to pursue PG / PhD\n• ⚡ No, I want to start working after UG`,
            sources: [], isGuidance: true,
        };
    }

    if (step === 3) {
        data.higherStudies = /yes|pg|phd|master|post|want to study|higher/i.test(message);
        session.step = 4;

        const streamRecs = COURSE_MAP[data.stream] || COURSE_MAP.arts;
        const recommended = (streamRecs[data.career] || streamRecs.general).slice(0, 4);
        const careerNote = CAREER_OUTCOMES[data.career] || CAREER_OUTCOMES.general;
        const pgNote = data.higherStudies
            ? '\n\n📚 SDNBVC also offers **PG programmes** (M.Sc., M.Com, M.A., M.B.A.) for your post-graduate aspirations!'
            : '';

        const streamLabel = data.stream.charAt(0).toUpperCase() + data.stream.slice(1);

        return {
            answer: `✅ Based on your profile — **${streamLabel} stream**, career goal: **${data.careerRaw}** — here are the recommended programmes at SDNBVC:\n\n${recommended.map((c, i) => `${i + 1}. **${c}**`).join('\n')}\n\n🎯 **Career outcomes:** ${careerNote}${pgNote}\n\n🏫 All programmes at SDNB Vaishnav College for Women (Autonomous), Chennai.\n\nType **"eligibility"** for admission criteria or **"contact"** to speak with the admissions team.`,
            sources: ['https://www.sdnbvc.edu.in/programmes-offered/'],
            isGuidance: true,
        };
    }

    // Reset after guidance completes
    session.step = 0;
    return null;
}

// ── Health Check ───────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    const groqConfigured = !!(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here');
    res.json({
        status: 'ok',
        service: 'SDNBVC RAG Chatbot v2.0',
        llm: 'Groq llama3-8b-8192',
        embeddings: 'sentence-transformers/all-MiniLM-L6-v2',
        groqConfigured,
        timestamp: new Date().toISOString(),
    });
});

// ── Chat Endpoint ──────────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
    try {
        const { question, sessionId } = req.body;

        if (!question || question.trim().length === 0) {
            return res.status(400).json({ error: 'Question is required.' });
        }

        const q = question.trim();
        const sid = (sessionId || 'default').toString().slice(0, 64);
        const session = getSession(sid);

        // ── Check Verified Answers ──
        const lowerQ = q.toLowerCase();
        for (const [trigger, response] of Object.entries(VERIFIED_ANSWERS)) {
            if (lowerQ.includes(trigger)) {
                console.log(`[INFO] Specific Verified Answer triggered for: "${trigger}"`);
                return res.json({
                    answer: response,
                    sources: ["https://www.sdnbvc.edu.in/"]
                });
            }
        }

        // ── Course Guidance Multi-Turn ─────────────────────────────────────────
        if (isCourseGuidanceQuery(q) && session.step === 0) {
            const guidance = runCourseGuidance(session, q);
            return res.json(guidance);
        }
        if (session.step > 0 && session.step < 5) {
            const guidance = runCourseGuidance(session, q);
            if (guidance) return res.json(guidance);
        }

        // ── RAG Retrieval ──────────────────────────────────────────────────────
        let contextChunks = [];
        let sources = [];

        try {
            // Fetch more context for comprehensive answers (6+ chunks)
            contextChunks = await search(q, 6);

            // ── Verified Answer Shortcut ──
            if (contextChunks.length > 0 && contextChunks[0].isVerified) {
                console.log(`[INFO] Verified answer found for: "${q}"`);
                return res.json({
                    answer: contextChunks[0].text,
                    sources: [contextChunks[0].url]
                });
            }

            sources = [...new Set(contextChunks.map(c => c.url).filter(Boolean))];
            console.log(`[INFO] Retrieved ${contextChunks.length} context chunks from ${sources.length} sources`);
        } catch (ragErr) {
            console.warn('[WARN] RAG retrieval failed:', ragErr.message);
        }

        const contextText = contextChunks.length > 0
            ? contextChunks.map((c, i) => `[Ref ${i + 1}] ${c.text}`).join('\n\n')
            : 'No specific context found. Please use your general knowledge about SDNBVC, Chennai.';

        // ── Groq LLM Call ──────────────────────────────────────────────────────
        const answer = await callGroq([
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: `OFFICIAL SDNBVC INFORMATION:\n\n${contextText || 'Use your knowledge about SDNBVC'}\n\n---\n\nQUESTION: ${q}\n\nProvide a professional, comprehensive, and authoritative answer.` },
        ], 600);  // Increased max tokens for detailed professional answers

        return res.json({ answer, sources });

    } catch (err) {
        console.error('[ERROR] /api/chat:', err.message);

        // Friendly error responses
        if (err.message.includes('GROQ_API_KEY not configured')) {
            return res.status(200).json({
                answer: `⚙️ **The AI Assistant is currently in maintenance mode.**\n\nTo enable full AI capabilities, please configure the \`GROQ_API_KEY\` in your \`.env\` file.\n\n### Need immediate help?\n\n• 📞 **Admissions:** 044-2836 1363\n\n• ✉️ **Email:** [principal@sdnbvc.edu.in](mailto:principal@sdnbvc.edu.in)\n\n• 🌐 **Official Website:** [www.sdnbvc.edu.in](https://www.sdnbvc.edu.in)`,
                sources: [],
            });
        }
        if (err.response?.status === 401) {
            return res.status(200).json({
                answer: `⚙️ API authentication failed. Please check your GROQ_API_KEY in the .env file.\n\nFor direct assistance: 📞 044-2836 1363`,
                sources: [],
            });
        }
        if (err.response?.status === 429) {
            return res.status(200).json({
                answer: `⏳ The AI service is receiving too many requests. Please try again in a moment.\n\nFor urgent queries: 📞 044-2836 1363`,
                sources: [],
            });
        }

        return res.status(200).json({
            answer: `I encountered a technical issue. For assistance, please visit www.sdnbvc.edu.in or call 📞 044-2836 1363.`,
            sources: [],
        });
    }
});

// ── Start Server ───────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    const groqOk = !!(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here');
    console.log(`\n🎓 SDNBVC RAG Chatbot v2.0`);
    console.log(`   Server:   http://localhost:${PORT}`);
    console.log(`   Health:   http://localhost:${PORT}/api/health`);
    console.log(`   Chat:     POST http://localhost:${PORT}/api/chat`);
    console.log(`   LLM:      Groq (${GROQ_MODEL})`);
    console.log(`   API Key:  ${groqOk ? '✅ Groq API key found' : '⚠️  GROQ_API_KEY not set — update .env'}`);
    console.log(`\nTip: Run "node rag/scraper.js" then "python rag/embed.py" to build vector store.\n`);
});
