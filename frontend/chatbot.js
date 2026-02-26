/**
 * chatbot.js — SDNBVC AI Chatbot Widget v2.0
 * Features: Floating toggle, quick actions, typing animation,
 *           sessionStorage persistence, Groq RAG API integration,
 *           markdown formatting, mobile responsive.
 *
 * Usage: <script src="chatbot.js"></script> at bottom of <body>
 * API:   POST /api/chat  {question, sessionId} → {answer, sources}
 */
(function () {
    'use strict';

    // ── Constants ──────────────────────────────────────────────────────────────
    const API_URL = 'http://localhost:3001/api/chat';
    const SESSION_KEY = 'sdnbvc_sid';
    const OPEN_KEY = 'sdnbvc_chat_open';
    const HISTORY_KEY = 'sdnbvc_multi_sessions';
    const ACTIVE_KEY = 'sdnbvc_active_session';

    const WIDGET_HTML = `
<button id="chatbot-toggle" aria-label="Open Chat Assistant" title="Chat with SDNBVC AI Assistant">
  💬
  <span class="cb-notif-dot" aria-hidden="true"></span>
</button>

<div id="chatbot-window" role="dialog" aria-label="SDNBVC AI Assistant" aria-modal="true">
  
  <!-- Sidebar -->
  <div class="cb-sidebar" id="cb-sidebar">
    <div class="cb-sidebar-header">
      <button class="cb-new-chat-btn" id="new-chat-btn"><span>+</span> New Chat</button>
    </div>
    <div class="cb-session-list" id="session-list"></div>
  </div>

  <!-- Main Chat Area -->
  <div class="cb-chat-main">
    <!-- Header -->
    <div class="cb-header">
      <div class="cb-header-avatar" aria-hidden="true">🎓</div>
      <div class="cb-header-info">
        <div class="cb-header-title">SDNBVC AI Assistant v2.1</div>
        <div class="cb-header-subtitle">
          <span class="cb-status-dot" aria-hidden="true"></span>
          Online — here to help
        </div>
      </div>
      <div class="cb-header-actions">
        <button class="cb-header-btn" id="chatbot-minimize" title="Minimize" aria-label="Minimize chat">─</button>
        <button class="cb-header-btn" id="chatbot-close" title="Close" aria-label="Close chat">✕</button>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="cb-quick-actions" id="quick-actions" role="group" aria-label="Quick question buttons">
      <button class="cb-quick-btn" data-msg="How to apply for admission at SDNBVC?">🎓 Apply Online</button>
      <button class="cb-quick-btn" data-msg="What are the admission eligibility criteria?">📋 Eligibility</button>
      <button class="cb-quick-btn" data-msg="Which course should I choose after 12th?">🗺️ Course Guidance</button>
      <button class="cb-quick-btn" data-msg="What are the contact details of SDNBVC?">📞 Contact Office</button>
    </div>

    <!-- Messages -->
    <div id="chat-body" role="log" aria-live="polite" aria-label="Chat messages"></div>

    <!-- Input -->
    <div class="cb-input-area">
      <input
        id="user-input"
        type="text"
        placeholder="Ask about admissions, courses, placement…"
        autocomplete="off"
        maxlength="500"
        aria-label="Type your question"
      />
      <button id="chat-send" title="Send" aria-label="Send message">➤</button>
    </div>
  </div>

</div>`;

    // ── Inject Widget HTML ─────────────────────────────────────────────────────
    const container = document.createElement('div');
    container.id = 'sdnbvc-chatbot-root';
    container.innerHTML = WIDGET_HTML;
    document.body.appendChild(container);

    // ── DOM Refs ───────────────────────────────────────────────────────────────
    const toggle = document.getElementById('chatbot-toggle');
    const window_ = document.getElementById('chatbot-window');
    const messages = document.getElementById('chat-body');
    const input = document.getElementById('user-input');
    const sendBtn = document.getElementById('chat-send');
    const minBtn = document.getElementById('chatbot-minimize');
    const closeBtn = document.getElementById('chatbot-close');
    const qActions = document.getElementById('quick-actions');
    const sessionList = document.getElementById('session-list');
    const newChatBtn = document.getElementById('new-chat-btn');
    const notifDot = toggle.querySelector('.cb-notif-dot');

    // ── State ──────────────────────────────────────────────────────────────────
    let sessions = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    let activeSessionId = localStorage.getItem(ACTIVE_KEY);

    // ── Session ────────────────────────────────────────────────────────────────
    function getSessionId() {
        // Return activeSessionId for multi-session alignment, fallback to sid
        return activeSessionId || sessionStorage.getItem(SESSION_KEY) || 'sid_default';
    }

    // ── Open / Close ───────────────────────────────────────────────────────────
    function openChat() {
        window_.classList.add('cb-open');
        toggle.classList.add('cb-hidden');
        if (notifDot) notifDot.style.display = 'none';
        sessionStorage.setItem(OPEN_KEY, '1');
        setTimeout(() => input.focus(), 350);
        scrollToBottom();
    }

    function closeChat() {
        window_.classList.remove('cb-open');
        toggle.classList.remove('cb-hidden');
        sessionStorage.removeItem(OPEN_KEY);
    }

    toggle.addEventListener('click', openChat);
    if (closeBtn) closeBtn.addEventListener('click', closeChat);
    if (minBtn) minBtn.addEventListener('click', closeChat);
    if (newChatBtn) newChatBtn.addEventListener('click', () => createSession());

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && window_.classList.contains('cb-open')) closeChat();
    });

    // Restore open state after page navigation
    if (sessionStorage.getItem(OPEN_KEY)) {
        setTimeout(openChat, 400);
    }

    // ── Quick Actions ──────────────────────────────────────────────────────────
    qActions.querySelectorAll('.cb-quick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const msg = btn.getAttribute('data-msg') || btn.textContent.trim();
            qActions.classList.add('cb-hidden');
            sendMessage(msg);
        });
    });

    function formatMarkdown(text) {
        if (!text) return '';
        return text
            // HTML escape first
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            // Bold and italic (ensure space before bold if preceded by punctuation)
            .replace(/([.!?])\*\*/g, '$1 **')
            .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            // Inline code
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            // Links [text](url)
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
            // Headings
            .replace(/^####\s(.+)$/gm, '<h4>$1</h4>')
            .replace(/^###\s(.+)$/gm, '<h4>$1</h4>')
            .replace(/^##\s(.+)$/gm, '<h3>$1</h3>')
            .replace(/^#\s(.+)$/gm, '<h3>$1</h3>')
            // Unordered list items
            .replace(/^\s*[-•*]\s(.+)$/gm, '<li>$1</li>')
            // Numbered list items
            .replace(/^\s*\d+\.\s(.+)$/gm, '<li>$1</li>')
            // Wrap consecutive <li> blocks in <ul>
            .replace(/((<li>.*?<\/li>\n?)+)/gs, '<ul>$1</ul>')
            // Line breaks
            .replace(/\n{2,}/g, '<br><br>')
            .replace(/\n/g, '<br>');
    }

    // ── Sessions Management ────────────────────────────────────────────────────
    function createSession() {
        const id = 'sess_' + Date.now();
        const newSession = {
            id,
            title: '',
            messages: [],
            ts: Date.now()
        };
        sessions.unshift(newSession);
        activeSessionId = id;
        saveSessions();
        renderSidebar();
        switchSession(id);
    }

    function saveSessions() {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(sessions));
        localStorage.setItem(ACTIVE_KEY, activeSessionId);
    }

    function renderSidebar() {
        if (!sessionList) return;
        sessionList.innerHTML = '';
        sessions.forEach(sess => {
            const item = document.createElement('div');
            item.className = `cb-session-item ${sess.id === activeSessionId ? 'active' : ''}`;
            item.innerHTML = `
                <div class="cb-sess-info">
                    <span class="cb-sess-icon">💬</span>
                    <span class="cb-sess-title">${sess.title || 'New Chat'}</span>
                </div>
                <button class="cb-sess-del" title="Delete session">🗑</button>
            `;
            item.onclick = (e) => {
                const delBtn = e.target.closest('.cb-sess-del');
                if (delBtn) {
                    e.stopPropagation();
                    deleteSession(sess.id);
                } else {
                    switchSession(sess.id);
                }
            };
            sessionList.appendChild(item);
        });
    }

    function switchSession(id) {
        activeSessionId = id;
        saveSessions();
        renderSidebar();
        messages.innerHTML = '';

        const session = sessions.find(s => s.id === id);
        if (session && session.messages.length > 0) {
            qActions.classList.add('cb-hidden');
            session.messages.forEach(m => renderMessage(m.role, m.content, m.sources, false));
        } else {
            qActions.classList.remove('cb-hidden');
            showGreeting();
        }
    }

    function deleteSession(id) {
        if (!confirm('Delete this conversation?')) return;
        sessions = sessions.filter(s => s.id !== id);
        if (activeSessionId === id) {
            activeSessionId = sessions.length > 0 ? sessions[0].id : null;
            if (!activeSessionId) {
                createSession();
                return;
            }
        }
        saveSessions();
        renderSidebar();
        if (activeSessionId) switchSession(activeSessionId);
    }

    function saveToHistory(role, content, sources) {
        const session = sessions.find(s => s.id === activeSessionId);
        if (session) {
            session.messages.push({ role, content, sources });
            if (role === 'user' && !session.title) {
                session.title = content.slice(0, 30) + (content.length > 30 ? '...' : '');
                renderSidebar();
            }
            saveSessions();
        }
    }

    function initSessions() {
        if (sessions.length === 0) {
            createSession();
        } else {
            if (!activeSessionId || !sessions.find(s => s.id === activeSessionId)) {
                activeSessionId = sessions[0].id;
            }
            renderSidebar();
            switchSession(activeSessionId);
        }
    }

    // ── Render Message ─────────────────────────────────────────────────────────
    function renderMessage(role, text, sources, shouldSave = true) {
        const row = document.createElement('div');
        row.className = `cb-msg ${role}`;

        // Avatar
        const avatar = document.createElement('div');
        avatar.className = 'cb-msg-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = role === 'assistant' ? '🎓' : '👤';

        // Bubble
        const bubble = document.createElement('div');
        bubble.className = 'cb-bubble';
        bubble.innerHTML = formatMarkdown(text);

        // Sources
        if (sources && sources.length > 0) {
            const srcEl = document.createElement('div');
            srcEl.className = 'cb-sources';
            srcEl.innerHTML = '<strong>Sources:</strong> ' +
                sources.map(url => {
                    try {
                        const hostname = new URL(url).hostname;
                        return `<a href="${url}" target="_blank" rel="noopener noreferrer">${hostname}</a>`;
                    } catch {
                        return `<span>${url}</span>`;
                    }
                }).join(' · ');
            bubble.appendChild(srcEl);
        }

        row.appendChild(avatar);
        row.appendChild(bubble);
        messages.appendChild(row);

        if (shouldSave) {
            saveToHistory(role, text, sources);
        }

        scrollToBottom();
        return row;
    }

    // ── Typing Indicator ───────────────────────────────────────────────────────
    let typingEl = null;
    function showTyping() {
        if (typingEl) return;
        typingEl = document.createElement('div');
        typingEl.id = 'cb-typing-wrap';
        typingEl.innerHTML = `
      <div class="cb-msg-avatar" aria-hidden="true" style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#8B1C2E,#a82338);color:#fff;display:flex;align-items:center;justify-content:center;font-size:.8rem;align-self:flex-end;">🎓</div>
      <div class="cb-typing-bubble">
        <div class="cb-typing-dots" aria-label="Assistant is typing">
          <span></span><span></span><span></span>
        </div>
      </div>`;
        messages.appendChild(typingEl);
        scrollToBottom();
    }
    function hideTyping() {
        if (typingEl) { typingEl.remove(); typingEl = null; }
    }

    // ── Scroll ─────────────────────────────────────────────────────────────────
    function scrollToBottom() {
        setTimeout(() => { messages.scrollTop = messages.scrollHeight; }, 50);
    }

    // ── Send Message ───────────────────────────────────────────────────────────
    let isSending = false;

    async function sendMessage(text) {
        text = (text || input.value || '').trim();
        if (!text || isSending) return;

        input.value = '';
        isSending = true;
        sendBtn.disabled = true;

        renderMessage('user', text, null);
        showTyping();

        try {
            const resp = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: text, sessionId: getSessionId() }),
            });

            hideTyping();

            if (!resp.ok) {
                renderMessage('assistant',
                    `⚠️ Server error (${resp.status}). Please try again shortly.`, []);
                return;
            }

            const data = await resp.json();
            const answer = data.answer || data.reply || data.message ||
                'I could not find an answer. Please contact the college at 📞 044-2836 1363.';
            const sources = Array.isArray(data.sources) ? data.sources : [];

            renderMessage('assistant', answer, sources);

        } catch (err) {
            hideTyping();
            console.error('[Chatbot] fetch error:', err);

            const isOffline = err.message && /fetch|network|failed/i.test(err.message);
            const msg = isOffline
                ? '📶 Cannot connect to the server. Please ensure the backend is running, or contact us at 📞 044-2836 1363.'
                : '⚠️ Something went wrong. Please try again or call 📞 044-2836 1363.';
            renderMessage('assistant', msg, []);
        } finally {
            isSending = false;
            sendBtn.disabled = false;
            input.focus();
        }
    }

    // ── Event Listeners ────────────────────────────────────────────────────────
    sendBtn.addEventListener('click', () => sendMessage());
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });

    // ── Greeting ───────────────────────────────────────────────────────────────
    function showGreeting() {
        if (messages.children.length === 0) {
            renderMessage('assistant', [
                'Hi 👋 I\'m the **SDNBVC AI Assistant** — powered by Groq AI.',
                '',
                'I can help you with:',
                '• 🎓 Admissions & eligibility',
                '• 📚 Courses & programme guidance',
                '• 💼 Placements & career paths',
                '• 🔬 Research & examination',
                '• 📞 Contact & student services',
                '',
                'Use the quick buttons above or just type your question!'
            ].join('\n'), [], false);
        }
    }

    initSessions();

})();
