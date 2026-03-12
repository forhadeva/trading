// Custom Live Chat - Admin Side Logic
document.addEventListener('DOMContentLoaded', () => {
    const sessionList = document.getElementById('fc-admin-session-list');
    const messagesArea = document.getElementById('fc-admin-messages-area');
    const chatForm = document.getElementById('fc-admin-chat-form');
    const chatInput = document.getElementById('fc-admin-chat-input');
    const chatSubmit = document.getElementById('fc-admin-chat-submit');
    const activeName = document.getElementById('fc-admin-active-name');
    const activeAvatar = document.getElementById('fc-admin-active-avatar');

    // Storage Key
    const STORAGE_KEY = 'fundifys_chat_sessions';
    let activeSessionId = null;

    // Get all sessions from localStorage
    function getSessions() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    }

    // Save sessions to localStorage
    function saveSessions(sessions) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }

    // Render the list of active chat sessions on the left
    function renderSessionList() {
        const sessions = getSessions();
        sessionList.innerHTML = '';

        const sessionKeys = Object.keys(sessions);
        
        if (sessionKeys.length === 0) {
            sessionList.innerHTML = '<div class="p-4 text-center text-gray-500 text-xs">No active chats</div>';
            return;
        }

        // Sort by most recent message
        sessionKeys.sort((a, b) => {
            const msgsA = sessions[a];
            const msgsB = sessions[b];
            if (!msgsA.length) return 1;
            if (!msgsB.length) return -1;
            return new Date(msgsB[msgsB.length - 1].timestamp) - new Date(msgsA[msgsA.length - 1].timestamp);
        });

        sessionKeys.forEach(sessionId => {
            const messages = sessions[sessionId];
            if (messages.length === 0) return;

            const lastMessage = messages[messages.length - 1];
            const isActive = sessionId === activeSessionId;
            const timeString = new Date(lastMessage.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            // Unread logic could be added here (e.g., check if last message is from user and not viewed)
            
            const sessionDiv = document.createElement('div');
            sessionDiv.className = `p-4 cursor-pointer hover:bg-white/5 transition-colors ${isActive ? 'bg-brand/5 border-l-2 border-brand' : ''}`;
            sessionDiv.onclick = () => selectSession(sessionId);

            sessionDiv.innerHTML = `
                <div class="flex items-start gap-3">
                    <div class="relative">
                        <div class="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold uppercase">
                            ${sessionId.substr(5, 2)}
                        </div>
                        <div class="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#1e293b] rounded-full"></div>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center justify-between mb-1">
                            <h4 class="text-sm font-bold ${isActive ? 'text-white' : 'text-gray-200'} truncate">Guest ${sessionId.substr(5, 4)}</h4>
                            <span class="text-[10px] ${isActive ? 'text-brand' : 'text-gray-500'} font-bold">${timeString}</span>
                        </div>
                        <p class="text-xs text-gray-400 truncate">${escapeHTML(lastMessage.text)}</p>
                    </div>
                </div>
            `;
            sessionList.appendChild(sessionDiv);
        });
    }

    // Handle selecting a specific chat session
    function selectSession(sessionId) {
        activeSessionId = sessionId;
        
        // Enable input
        chatInput.disabled = false;
        chatSubmit.disabled = false;
        
        // Update header
        activeName.textContent = `Guest ${sessionId.substr(5, 4)}`;
        activeAvatar.textContent = sessionId.substr(5, 2).toUpperCase();
        
        renderSessionList(); // Update sidebar active state
        renderActiveChat();  // Render messages
    }

    // Render the messages for the active session
    function renderActiveChat() {
        if (!activeSessionId) return;

        const sessions = getSessions();
        const messages = sessions[activeSessionId] || [];
        
        messagesArea.innerHTML = '';

        if (messages.length === 0) {
            messagesArea.innerHTML = '<div class="m-auto text-gray-500 text-sm">No messages yet.</div>';
            return;
        }

        messages.forEach(msg => {
            const isAdmin = msg.sender === 'admin';
            const timeString = new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

            const messageDiv = document.createElement('div');
            
            if (isAdmin) {
                // Sent message (Admin)
                messageDiv.className = 'flex items-start gap-3 max-w-[80%] ml-auto flex-row-reverse';
                messageDiv.innerHTML = `
                    <div class="w-8 h-8 rounded-full bg-brand flex items-center justify-center font-bold shrink-0 text-xs border border-brand text-white shadow-lg shadow-brand/20">
                        A
                    </div>
                    <div class="flex flex-col items-end">
                        <div class="bg-brand text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm shadow-md leading-relaxed">
                            ${escapeHTML(msg.text)}
                        </div>
                        <span class="text-[10px] text-brand/70 mt-1.5 block px-1 text-right">${timeString} <i class="fa-solid fa-check-double text-[8px] ml-0.5"></i></span>
                    </div>
                `;
            } else {
                // Received message (User)
                messageDiv.className = 'flex items-start gap-3 max-w-[80%]';
                const initial = activeSessionId.substr(5, 2).toUpperCase();
                messageDiv.innerHTML = `
                    <div class="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold shrink-0 text-xs text-white uppercase">
                        ${initial}
                    </div>
                    <div>
                        <div class="bg-white/5 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-gray-300 shadow-sm leading-relaxed">
                            ${escapeHTML(msg.text)}
                        </div>
                        <span class="text-[10px] text-gray-500 mt-1.5 block px-1">${timeString}</span>
                    </div>
                `;
            }
            
            messagesArea.appendChild(messageDiv);
        });
        
        scrollToBottom();
    }

    // Add a message to storage
    function addMessageToStorage(sessionId, sender, text) {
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
        renderSessionList();
        renderActiveChat();
    }

    // Scroll to bottom of messages
    function scrollToBottom() {
        messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    // Handle form submit (Admin replying)
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!activeSessionId) return;

        const text = chatInput.value.trim();
        if (!text) return;
        
        addMessageToStorage(activeSessionId, 'admin', text);
        chatInput.value = '';
    });

    // Listen for storage changes (real-time updates from users)
    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
            renderSessionList();
            if (activeSessionId) {
                renderActiveChat();
            }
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
    renderSessionList();
});
