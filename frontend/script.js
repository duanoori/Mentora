/**
 * Mentora - Modern Chat Application with Markdown Support
 * Uses marked.js for rich text rendering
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
        
        // Configure marked.js for safe rendering
        this.markedOptions = {
            breaks: true,
            gfm: true,
            headerIds: false,
            mangle: false
        };
        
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
                    <p>Your intelligent AI assistant is ready to help. Ask anything! <br><small>Supports <strong>bold</strong>, *italics*, lists, code blocks, and more.</small></p>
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
    
    /**
     * RENDER MARKDOWN SAFELY
     * Converts markdown to HTML with proper styling and security
     */
    renderMarkdown(text) {
        if (!text || typeof text !== 'string') return '';
        
        try {
            // Sanitize input first
            const sanitizedText = text
                .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                .replace(/on\w+="[^"]*"/gi, '');
            
            // Render with marked.js
            const html = marked.parse(sanitizedText, this.markedOptions);
            
            // Create temporary element to process links and security
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = html;
            
            // Secure links
            const links = tempDiv.querySelectorAll('a');
            links.forEach(link => {
                link.target = '_blank';
                link.rel = 'noopener noreferrer nofollow';
                link.style.color = '#3b82f6';
                link.style.textDecoration = 'underline';
            });
            
            // Secure images
            const images = tempDiv.querySelectorAll('img');
            images.forEach(img => {
                img.loading = 'lazy';
                img.style.maxWidth = '100%';
                img.style.height = 'auto';
                img.style.borderRadius = '8px';
            });
            
            return tempDiv.innerHTML;
        } catch (error) {
            console.warn('Markdown rendering failed:', error);
            return this.escapeHtml(text);
        }
    }
    
    /**
     * ESCAPE PLAIN TEXT (fallback)
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    /**
     * FIXED addMessage with Markdown Support
     */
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
        
        // Render markdown for bot responses, plain text for user
        const renderedContent = sender === 'bot' ? 
            this.renderMarkdown(text) : 
            this.escapeHtml(text);
        
        messageWrapper.innerHTML = `
            ${sender === 'user' ? '' : `<div class="message-avatar">${avatar}</div>`}
            <div class="message-bubble ${sender}" id="${messageId}">
                ${renderedContent}
            </div>
            ${sender === 'user' ? `<div class="message-avatar">${avatar}</div>` : ''}
        `;
        
        // Add to DOM
        this.chatBox.appendChild(messageWrapper);
        
        // Enhance message with event listeners
        this.enhanceMessage(messageWrapper, sender);
        
        // Trigger animation with stagger
        requestAnimationFrame(() => {
            messageWrapper.classList.add('fade-in');
        });
        
        this.scrollToBottom();
        return messageId;
    }
    
    /**
     * Enhance message with interactive features
     */
    enhanceMessage(wrapper, sender) {
        const bubble = wrapper.querySelector('.message-bubble');
        if (!bubble) return;
        
        // Copy button for long messages
        if (bubble.textContent.length > 50) {
            const copyBtn = document.createElement('button');
            copyBtn.innerHTML = '📋';
            copyBtn.className = 'copy-btn';
            copyBtn.title = 'Copy message';
            copyBtn.style.cssText = `
                position: absolute;
                top: 8px;
                right: 8px;
                width: 28px;
                height: 28px;
                border: none;
                background: rgba(255,255,255,0.1);
                color: ${sender === 'user' ? '#fff' : '#e2e8f0'};
                border-radius: 50%;
                cursor: pointer;
                opacity: 0;
                transition: all 0.2s ease;
                font-size: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
            `;
            
            copyBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                navigator.clipboard.writeText(bubble.textContent).then(() => {
                    copyBtn.innerHTML = '✅';
                    setTimeout(() => copyBtn.innerHTML = '📋', 2000);
                });
            });
            
            bubble.style.position = 'relative';
            bubble.appendChild(copyBtn);
            
            // Show on hover
            bubble.addEventListener('mouseenter', () => {
                copyBtn.style.opacity = '1';
            });
            bubble.addEventListener('mouseleave', () => {
                copyBtn.style.opacity = '0';
            });
        }
        
        // Code block syntax highlighting (basic)
        const codeBlocks = bubble.querySelectorAll('pre code');
        codeBlocks.forEach((code, index) => {
            // Add line numbers
            const lines = code.textContent.split('\n').filter(line => line.trim());
            if (lines.length > 1) {
                code.innerHTML = lines.map((line, i) => 
                    `<span class="line">${i + 1}</span>${this.escapeHtml(line)}`
                ).join('\n');
            }
        });
    }
    
    async sendMessage() {
        const message = this.userInput.value.trim();
        if (!message || this.isLoading) return;
        
        // Disable input and show loading state
        this.isLoading = true;
        this.userInput.value = '';
        this.userInput.disabled = true;
        this.sendBtn.disabled = true;
        this.sendBtn.innerHTML = '<div class="typing-dots"><div class="typing-dot"></div></div>';
        this.updateSendButtonState();
        this.autoResizeInput();
        
        try {
            // Add user message
            await this.addMessage(message, 'user');
            
            // Show typing indicator
            this.showTypingIndicator();
            
            // Send to backend
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout
            
            const response = await fetch('http://127.0.0.1:5000/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                signal: controller.signal,
                body: JSON.stringify({ message: message })
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Remove typing and add bot response
            this.removeTypingIndicator();
            await this.addMessage(data.response || 'No response received.', 'bot');
            
        } catch (error) {
            console.error('Chat error:', error);
            this.removeTypingIndicator();
            
            let errorMessage = 'Sorry, something went wrong. Please try again.';
            if (error.name === 'AbortError') {
                errorMessage = 'Request timed out. Please try again.';
            } else if (error.message.includes('Failed to fetch')) {
                errorMessage = 'Cannot connect to server. Check if backend is running.';
            }
            
            await this.addMessage(errorMessage, 'bot');
        } finally {
            // Re-enable input
            this.isLoading = false;
            this.userInput.disabled = false;
            this.userInput.focus();
            this.sendBtn.disabled = false;
            this.sendBtn.innerHTML = `
                <svg class="send-icon" width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M2 21L23 12L2 3V10L17 12L2 14V21Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;
            this.updateSendButtonState();
            this.scrollToBottom();
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mentoraChat = new MentoraChat();
});

// Global keyboard shortcuts
document.addEventListener('keydown', (e) => {
    const chat = window.mentoraChat;
    if (!chat) return;
    
    // Cmd/Ctrl + Enter to send
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        chat.sendMessage();
    }
    
    // Escape to clear input
    if (e.key === 'Escape') {
        const input = document.getElementById('user-input');
        if (document.activeElement === input) {
            input.blur();
        }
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