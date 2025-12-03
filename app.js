require('dotenv').config();
const express = require('express');
const path = require('path');
const Groq = require('groq-sdk');

const app = express();

// JSON 파싱 미들웨어
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Groq 클라이언트 초기화
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 챗봇 API 엔드포인트
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: '메시지를 입력해주세요.' });
    }

    console.log('📩 받은 메시지:', message);

    // Groq API 호출 (완전 무료!)
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "당신은 친절하고 도움이 되는 AI 어시스턴트입니다. 한국어로 자연스럽게 대화해주세요."
        },
        {
          role: "user",
          content: message
        }
      ],
      model: "llama-3.3-70b-versatile", // 무료 모델
      temperature: 0.7,
      max_tokens: 1000,
    });

    const reply = chatCompletion.choices[0].message.content;

    console.log('✅ AI 응답:', reply);

    res.json({ reply });

  } catch (error) {
    console.error('❌ Groq API 에러:', error.message);
    
    res.status(500).json({ 
      error: 'AI 응답 생성 중 오류가 발생했습니다.',
      details: error.message 
    });
  }
});
  
const PORT = 8080;
app.listen(PORT, () => {
  console.log(`✅ 서버 실행 중: http://localhost:${PORT}`);
  console.log(`📁 public 폴더에서 파일 제공`);
  if (!process.env.GROQ_API_KEY) {
    console.warn('⚠️  경고: GROQ_API_KEY가 설정되지 않았습니다!');
  } else {
    console.log('✅ Groq API 키 확인됨');
  }
});