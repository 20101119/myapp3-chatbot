const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const chatMessages = document.getElementById('chatMessages');
const sendButton = document.getElementById('sendButton');

// 메시지 추가 함수
function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // 스크롤을 최신 메시지로 이동
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 타이핑 인디케이터 추가/제거
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message';
    typingDiv.id = 'typingIndicator';
    
    const indicatorDiv = document.createElement('div');
    indicatorDiv.className = 'typing-indicator';
    indicatorDiv.innerHTML = '<span></span><span></span><span></span>';
    
    typingDiv.appendChild(indicatorDiv);
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// 폼 제출 처리
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const message = userInput.value.trim();
    if (!message) return;
    
    // 사용자 메시지 표시
    addMessage(message, true);
    userInput.value = '';
    
    // 버튼 비활성화 및 타이핑 인디케이터 표시
    sendButton.disabled = true;
    showTypingIndicator();
    
    try {
        // API 요청
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message })
        });
        
        const data = await response.json();
        
        // 타이핑 인디케이터 제거
        hideTypingIndicator();
        
        if (response.ok) {
            // AI 응답 표시
            addMessage(data.reply);
        } else {
            // 에러 메시지 표시
            addMessage(`오류: ${data.error || '응답을 받을 수 없습니다.'}`, false);
        }
    } catch (error) {
        hideTypingIndicator();
        addMessage('서버 연결에 실패했습니다. 서버가 실행 중인지 확인해주세요.', false);
        console.error('Error:', error);
    } finally {
        // 버튼 다시 활성화
        sendButton.disabled = false;
        userInput.focus();
    }
});

// Enter 키로 전송 (Shift+Enter는 줄바꿈)
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatForm.dispatchEvent(new Event('submit'));
    }
});

// 페이지 로드 시 입력창에 포커스
userInput.focus();