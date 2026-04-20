/**
 * Mentora - Modern Chat Application
 * Enhanced with smooth animations, responsive design, and professional UX
 */

class MentoraChat {
    constructor() {
        this.chatBox = document.getElementById('chat-box');
        this.userInput = document.getElementById('user-input');
        this.sendBtn = document.getElementById('sendBtn');
        this.sidebar = document.getElementById('sidebar');
        this.sidebarToggle = document.getElementById('sidebarToggle');
        this.mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
        this.clearChatBtn = document.querySelector('.clear-chat-btn');
        
        this.typingIndicator = null;
        this.isTyping = false;
        this.isLoading = false;
        
        this.init();
    }
    
    init() {
        // Event listeners
        this.userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        
        // Sidebar controls
        this.sidebarToggle?.addEventListener('click', () => this.toggleSidebar());
        this.mobileSidebarToggle?.addEventListener('click', () => this.toggleSidebar());
        
        // Clear chat
        this.clearChatBtn.addEventListener('click', () => this.clearChat());
        
        // Input focus/blur effects
        this.userInput.addEventListener('input', () => {
            this.updateSendButtonState();
        });
        
        this.userInput.addEventListener('focus', () => {
            this.scrollToBottom();
        });
        
        // Auto-resize input
        this.userInput.addEventListener('input', this.autoResizeInput.bind(this));
        
        // Prevent scrolling on mobile when typing
        this.userInput.addEventListener('focus', () => {
            document.body.classList.add('input-focused');
        });
        this.userInput.addEventListener('blur', () => {
            document.body.classList.remove('input-focused');
        });
        
        // Initialize scroll behavior
        this.chatBox.classList.add('smooth-scroll');
        
        this.updateSendButtonState();
    }
    
    autoResizeInput() {
        this.userInput.style.height = 'auto';
        this.userInput.style.height = Math.min(this.userInput.scrollHeight, 120) + 'px';
    }
    
    updateSendButtonState() {
        const hasText = this.userInput.value.trim().length > 0;
        this.sendBtn.disabled = !hasText || this.isLoading;
    }
    
    toggleSidebar() {
        this.sidebar.classList.toggle('hidden');
    }
    
    clearChat() {
        if (confirm('Clear all messages? This cannot be undone.')) {
            this.chatBox.innerHTML = `
                <div class="welcome-screen">
                    <div class="welcome-icon">🧠</div>
                    <h2>Welcome to Mentora</h2>
                    <p>Your intelligent AI assistant is ready to help. Ask anything!</p>
                </div>
            `;
            this.scrollToBottom();
        }
    }
    
    scrollToBottom(smooth = true) {
        if (smooth) {
            this.chatBox.scrollTo({
                top: this.chatBox.scrollHeight,
                behavior: 'smooth'
            });
        } else {
            this.chatBox.scrollTop = this.chatBox.scrollHeight;
        }
    }
    
    showTypingIndicator() {
        if (this.isTyping) return;
        
        this.isTyping = true;
        this.removeTypingIndicator();
        
        const typingWrapper = document.createElement('div');
        typingWrapper.className = 'typing-indicator';
        typingWrapper.id = 'typing-indicator';
        
        typingWrapper.innerHTML = `
            <div class="typing-avatar">🤖</div>
            <div class="typing-bubble">
                <div class="typing-dots">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        
        this.chatBox.appendChild(typingWrapper);
        this.scrollToBottom();
    }
    
    removeTypingIndicator() {
        const typing = document.getElementById('typing-indicator');
        if (typing) {
            typing.remove();
        }
        this.isTyping = false;
    }
    
    async addMessage(text, sender) {
        // Remove welcome screen if it exists
        const welcomeScreen = this.chatBox.querySelector('.welcome-screen');
        if (welcomeScreen && sender === 'user') {
            welcomeScreen.remove();
        }
        
        const messageWrapper = document.createElement('div');
        messageWrapper.className = `message-wrapper ${sender}`;
        
        const avatar = sender === 'user' ? '🧑' : '🤖';
        const messageId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        messageWrapper.innerHTML = `
            ${sender === 'user' ? '' : `<div class="message-avatar">${avatar}</div>`}
            <div class="message-bubble ${sender}" id="${messageId}">${this.escapeHtml(text)}</div>
            ${sender === 'user' ? `<div class="message-avatar">${avatar}</div>` : ''}
        `;
        
        // Add staggered animation
        messageWrapper.style.animationDelay = '0s';
        this.chatBox.appendChild(messageWrapper);
        
        // Trigger animation
        requestAnimationFrame(() => {
            messageWrapper.style.opacity = '1';
        });
        
        this.scrollToBottom();
        return messageId;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    async sendMessage() {
        const message = this.userInput.value.trim();
        if (!message || this.isLoading) return;
        
        // Disable input and show loading state
        this.isLoading = true;
        this.userInput.value = '';
        this.userInput.disabled = true;
        this.sendBtn.disabled = true;
        this.updateSendButtonState();
        this.autoResizeInput();
        
        try {
            // Add user message
            await this.addMessage(message, 'user');
            
            // Show typing indicator
            this.showTypingIndicator();
            
            // Send to backend
            const response = await fetch('http://127.0.0.1:5000/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: message })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Remove typing and add bot response
            this.removeTypingIndicator();
            await this.addMessage(data.response, 'bot');
            
        } catch (error) {
            console.error('Chat error:', error);
            this.removeTypingIndicator();
            await this.addMessage('Sorry, I encountered an error. Please try again.', 'bot');
        } finally {
            // Re-enable input
            this.isLoading = false;
            this.userInput.disabled = false;
            this.userInput.focus();
            this.updateSendButtonState();
            this.scrollToBottom();
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MentoraChat();
});

// Global keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Cmd/Ctrl + Enter to send
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        const chat = window.mentoraChat || new MentoraChat();
        chat.sendMessage();
    }
    
    // Escape to clear input
    if (e.key === 'Escape') {
        document.getElementById('user-input').blur();
    }
});

// PWA-like behavior for mobile
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {
            // Ignore service worker errors
        });
    });
}

// Performance optimization: requestAnimationFrame for scroll
let scrollTimeout;
function optimizedScroll() {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        window.scrollTo(0, 1);
    }, 250);
}