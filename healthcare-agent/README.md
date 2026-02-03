# 🏥 HealthBot – Voice-Based Healthcare Assistant (AG-UI)

HealthBot is a **voice-enabled, AI-powered healthcare support assistant** built using **Next.js** and an **Agentic UI (AG-UI)** architecture.  
It provides **general wellness guidance** and **health-related reminders** through natural voice interaction while strictly avoiding medical diagnosis or prescriptions.

> ⚠️ **Disclaimer:**  
> HealthBot provides general health information only.  
> It is **not a medical diagnostic system** and **does not replace professional medical advice**.

---

## 🚀 Features

- 🎙️ **Voice-Based Interaction**
  - Natural speech input
  - Text-to-Speech responses

- 🧠 **AI-Powered Reasoning**
  - Intent detection (symptoms, reminders, wellness queries)
  - Safe and non-diagnostic responses

- 🖥️ **Agentic UI (AG-UI)**
  - UI state is controlled by the AI agent
  - No hardcoded buttons or static flows
  - Frontend reacts only to agent decisions

- ⏰ **Health Reminders**
  - Medicine and wellness reminders
  - Voice-based confirmation

- 🔐 **Medical Safety Guardrails**
  - No diagnosis or prescriptions
  - Always includes disclaimers
  - Redirects users to doctors when needed

---

## 🧠 How It Works (Architecture)

User Voice / Text
↓
Speech-to-Text (STT)
↓
AI Agent (LLM + Safety Rules)
↓
JSON Response (Intent + UI Action)
↓
Next.js Frontend (AG-UI)
↓
Text-to-Speech (TTS)

The frontend does **not control UI logic**.  
It simply renders components based on the `ui_action` returned by the AI agent.

---

## 🧩 Agentic UI (AG-UI) Concept

Traditional UI:
- User clicks buttons
- UI decides what happens

AG-UI:
- User speaks or types
- AI agent reasons
- UI changes automatically based on agent output

Example:
- User: *“I have a headache”*
- Agent:
  - Shows wellness advice panel
  - Displays safety disclaimer
  - Plays voice response

---

## 🛠️ Tech Stack

### Frontend
- Next.js (App Router)
- React
- TypeScript

### AI & Voice
- Large Language Model (LLM)
- Speech-to-Text (Whisper / AssemblyAI – optional)
- Text-to-Speech (gTTS / ElevenLabs – optional)

### Architecture Pattern
- Agentic UI (AG-UI)
- Intent-based reasoning
- JSON-driven UI rendering

---


---

## 🏁 Getting Started

### 1️⃣ Install Dependencies
```bash
npm install
### 2 Run
npm run dev


