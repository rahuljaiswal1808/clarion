# Clarion 🧠

**Clarion** is an AI-powered Socratic companion designed to help engineering leaders think clearly. It acts as a "rubber duck" that talks back—asking precise, non-advice-giving questions to help you navigate complex decisions and leadership dilemmas.

## Features ✨

- **Voice-First Interface**: Speak your thoughts naturally and hear Clarion respond.
- **Socratic Engine**: Uses a specialized prompt taxonomy to ask Clarifying, Assumption-Exposing, and Trade-off questions.
- **Mixed Mode**: Switch seamlessly between voice and text chat.
- **Reflection Summaries**: Generates a structured summary of your thinking after every session.
- **Privacy-Focused**: Sessions are stored locally (for MVP/Dev) and designed for privacy.

## Tech Stack 🛠️

- **Frontend**: Next.js 14, React, Tailwind CSS (via globals.css variables)
- **AI/LLM**: OpenAI GPT-4 (Intelligence), Whisper (Transcription)
- **State**: File-based session persistence (Dev optimized)
- **Styling**: Custom Glassmorphism UI

## getting Started 🚀

### Prerequisites
- Node.js 18+
- An OpenAI API Key

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/clarion.git
    cd clarion
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env.local` file in the root directory:
    ```bash
    cp .env.example .env.local
    ```
    Add your OpenAI key:
    ```env
    OPENAI_API_KEY=sk-your-openai-key-here
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

5.  **Open the app:**
    Navigate to [http://localhost:3000](http://localhost:3000)

## How It Works 🧠

Clarion follows three core rules:
1.  **Never give advice.**
2.  **Only ask questions.**
3.  **Help the user find their own clarity.**

It uses a "Question Taxonomy" to identify what kind of question will best unblock your thinking (e.g., exposing a hidden fear or highlighting a contradiction).

## Contributing 🤝

Contributions are welcome! Please feel free to submit a Pull Request.

## License 📄

MIT License
