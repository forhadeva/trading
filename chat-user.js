// Custom Live Chat - User Side Logic
document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('fc-toggle-btn');
    const closeBtn = document.getElementById('fc-close-btn');
    const chatWidget = document.getElementById('fc-chat-widget');
    const chatForm = document.getElementById('fc-chat-form');
    const chatInput = document.getElementById('fc-chat-input');
    const messagesArea = document.getElementById('fc-messages-area');

    // Storage Key
    const STORAGE_KEY = 'fundifys_chat_sessions';
    
    // Generate or retrieve Session ID
    let sessionId = localStorage.getItem('fundifys_current_session');
    if (!sessionId) {
        sessionId = 'user_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('fundifys_current_session', sessionId);
    }

    // Toggle Chat Widget
    function toggleChat() {
        const isOpen = !chatWidget.classList.contains('opacity-0');
        if (isOpen) {
            chatWidget.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
            chatWidget.classList.remove('opacity-100', 'translate-y-0');
        } else {
            chatWidget.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
            chatWidget.classList.add('opacity-100', 'translate-y-0');
            chatInput.focus();
            scrollToBottom();
            
            // Send initial greeting if empty
            const sessions = getSessions();
            if (!sessions[sessionId] || sessions[sessionId].length === 0) {
                addMessageToStorage('admin', 'Hello! Welcome to Fundifys support. How can we help you today?');
            }
        }
    }

    toggleBtn.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', toggleChat);

    // Get all sessions from localStorage
    function getSessions() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    }

    // Save sessions to localStorage
    function saveSessions(sessions) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }

    // Add a message to storage
    function addMessageToStorage(sender, text) {
        const sessions = getSessions();
        if (!sessions[sessionId]) {
            sessions[sessionId] = [];
        }
        
        sessions[sessionId].push({
            sender: sender, 
            text: text,
            timestamp: new Date().toISOString()
        });
        
        saveSessions(sessions);
        renderMessages();
    }

    // Render messages to the UI
    function renderMessages() {
        const sessions = getSessions();
        const messages = sessions[sessionId] || [];
        
        messagesArea.innerHTML = '';
        
        messages.forEach(msg => {
            const isUser = msg.sender === 'user';
            
            const messageDiv = document.createElement('div');
            messageDiv.className = `flex w-full ${isUser ? 'justify-end' : 'justify-start'}`;
            
            const timeString = new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            if (isUser) {
                messageDiv.innerHTML = `
                    <div class="flex flex-col items-end max-w-[80%]">
                        <div class="bg-brand text-white text-sm px-4 py-2.5 rounded-2xl rounded-tr-sm shadow-md">
                            ${escapeHTML(msg.text)}
                        </div>
                        <span class="text-[10px] text-gray-500 mt-1 mr-1">${timeString}</span>
                    </div>
                `;
            } else {
                messageDiv.innerHTML = `
                    <div class="flex gap-2 max-w-[80%]">
                        <div class="w-6 h-6 rounded-full bg-brand-dark flex items-center justify-center shrink-0 mt-1">
                            <span class="text-white text-[10px] font-bold">F</span>
                        </div>
                        <div class="flex flex-col items-start">
                            <div class="bg-white/10 text-white text-sm px-4 py-2.5 rounded-2xl rounded-tl-sm shadow-md border border-white/5">
                                ${escapeHTML(msg.text)}
                            </div>
                            <span class="text-[10px] text-gray-500 mt-1 ml-1">${timeString}</span>
                        </div>
                    </div>
                `;
            }
            
            messagesArea.appendChild(messageDiv);
        });
        
        scrollToBottom();
    }

    // Scroll to bottom of messages
    function scrollToBottom() {
        messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    // Handle Form Submit
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text) return;
        
        addMessageToStorage('user', text);
        chatInput.value = '';
    });

    // Listen for storage changes (real-time updates from other tabs like admin)
    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
            renderMessages();
        }
    });

    // Helper to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Initial render
    renderMessages();
    
    // Auto-open after 5 seconds if no previous session (optional engagement trick)
    // setTimeout(() => {
    //     const sessions = getSessions();
    //     if (!sessions[sessionId] && chatWidget.classList.contains('opacity-0')) {
    //         toggleChat();
    //     }
    // }, 5000);
});
