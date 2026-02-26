
const axios = require('axios');

async function testChat() {
    console.log("--- Testing Verified Answer ---");
    try {
        const res1 = await axios.post('http://localhost:3001/api/chat', {
            question: "bca eligibility",
            sessionId: "test-verif"
        });
        console.log("Q: bca eligibility");
        console.log("A:", res1.data.answer);
        console.log("Sources:", res1.data.sources);
        console.log("-----------------------------\n");
    } catch (e) {
        console.error("Test 1 failed:", e.message);
    }

    console.log("--- Testing General RAG Answer ---");
    try {
        const res2 = await axios.post('http://localhost:3001/api/chat', {
            question: "who is the principal?",
            sessionId: "test-rag"
        });
        console.log("Q: who is the principal?");
        console.log("A:", res2.data.answer);
        console.log("Sources:", res2.data.sources);
        console.log("-----------------------------\n");
    } catch (e) {
        if (e.response) {
            console.error("Test 2 failed:", e.response.data);
        } else {
            console.error("Test 2 failed:", e.message);
        }
    }
}

testChat();
