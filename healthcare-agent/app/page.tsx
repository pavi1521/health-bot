'use client';

import { useState, useEffect, useRef } from 'react';

// Types for our Agent Response
type Intent =
  | 'symptom_discussion'
  | 'general_wellness'
  | 'reminder_request'
  | 'unsafe_medical_request'
  | 'general_health_question';

type UIAction =
  | 'show_wellness_card'
  | 'show_reminder_popup'
  | 'show_warning_banner'
  | 'show_help_suggestion'
  | 'idle';

interface AgentResponse {
  intent: Intent;
  ui_action: UIAction;
  message: string;
  voice: boolean;
  /* eslint-disable @typescript-eslint/no-explicit-any */
}

interface ChatMessage {
  role: 'user' | 'agent';
  text: string;
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // UI States driven by Agent
  const [showWarning, setShowWarning] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [showWellness, setShowWellness] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speak = (text: string) => {
    if (typeof window !== 'undefined') {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const resetUI = () => {
    setShowWarning(false);
    setShowReminder(false);
    setShowWellness(false);
    setShowHelp(false);
  };

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);
    resetUI();

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: text }),
      });

      const data: AgentResponse = await res.json();

      const agentMsg: ChatMessage = { role: 'agent', text: data.message };
      setMessages(prev => [...prev, agentMsg]);

      if (data.ui_action === 'show_warning_banner') setShowWarning(true);
      if (data.ui_action === 'show_reminder_popup') setShowReminder(true);
      if (data.ui_action === 'show_wellness_card') setShowWellness(true);
      if (data.ui_action === 'show_help_suggestion') setShowHelp(true);

      if (data.intent === 'symptom_discussion') {
        setShowWellness(true);
        setShowWarning(true);
      }

      if (data.voice) {
        speak(data.message);
      }

    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'agent', text: "I'm having trouble connecting. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleVoice = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  // Process Audio with Whisper API
  const processAudio = async (audioBlob: Blob) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', audioBlob);

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // If we got an error message from backend (like missing key) but it's returned as successful json
      if (data.isError) {
        setMessages(prev => [...prev, { role: 'agent', text: data.text }]);
        return;
      }

      // Once we have text, send to Agent
      handleSend(data.text);

    } catch (err: any) {
      console.error("Transcription Error:", err);
      setMessages(prev => [...prev, { role: 'agent', text: "Sorry, I couldn't hear that properly. (" + (err.message || 'Error') + ")" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container">
      {/* Header / Wellness Area */}
      <header style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 300, marginBottom: '10px' }}>Health<span style={{ color: 'var(--primary)', fontWeight: 600 }}>OS</span> AI</h1>
      </header>

      {/* Dynamic Agent UI Layer */}
      {showWarning && (
        <div className="warning-banner">
          <span>⚠️</span>
          <span><strong>Disclaimer:</strong> This is general information, not medical advice. Consult a doctor for professional help.</span>
        </div>
      )}

      {showWellness && (
        <div className="wellness-card glass-panel">
          <span className="wellness-icon">🌿</span>
          <div className="wellness-title">Wellness Tip</div>
          <div className="wellness-text">Stay hydrated, rest well, and maintain a balanced diet. Small steps lead to big changes.</div>
        </div>
      )}

      {showHelp && (
        <div className="wellness-card glass-panel" style={{ background: '#f0f9ff', borderColor: 'var(--primary)' }}>
          <span className="wellness-icon">💡</span>
          <div className="wellness-title">Suggested Topics</div>
          <div className="wellness-text">
            Try asking: "How to sleep better?", "What are good sources of protein?", or "Benefits of meditation".
          </div>
        </div>
      )}

      {/* Main Chat Interface */}
      <div className="chat-area glass-panel">
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-dim)', marginTop: '40px' }}>
            <p>Tap the microphone to speak...</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role === 'user' ? 'user-msg' : 'agent-msg'}`}>
            {msg.text}
          </div>
        ))}
        {isLoading && <div className="message agent-msg">...</div>}
        <div ref={messagesEndRef} />
      </div>

      {/* Reminder Popup Overlay */}
      {showReminder && (
        <div className="modal-overlay" onClick={() => setShowReminder(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>⏰ Reminder Set</h3>
            <p>I'll remind you as requested.</p>
            <button className="btn-primary" onClick={() => setShowReminder(false)}>Okay, Thanks</button>
          </div>
        </div>
      )}

      {/* Input Controls */}
      <div className="controls-area">
        <input
          type="text"
          className="input-glass"
          placeholder="Type or speak..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(inputText)}
          disabled={isRecording}
        />

        <button
          className={`btn-icon ${isRecording ? 'active' : ''}`}
          onClick={toggleVoice}
          title={isRecording ? "Stop Recording" : "Start Recording"}
        >
          {isRecording ? (
            // Stop Icon
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
          ) : (
            // Mic Icon
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
          )}
        </button>

        <button
          className="btn-icon"
          onClick={() => handleSend(inputText)}
          style={{ transform: 'rotate(-45deg)' }}
          disabled={isRecording}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
        </button>
      </div>
    </main>
  );
}
