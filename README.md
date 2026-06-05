# Math Whiz 🚀

**Math Whiz** is an interactive, AI-powered learning platform designed to make math practice fun and engaging for students of all ages (K-12). Created with love and powered by Genkit AI, it turns math drills into an arcade adventure.

## ✨ Features

- **Adaptive Math Problems**: AI-generated word problems and math operations tailored to 13 difficulty levels (Kindergarten to Grade 12).
- **AI Tutors**: Powered by Genkit, the app provides step-by-step breakdowns and explanations for every problem using an internal verified calculator tool.
- **Game Arcade**: Solve problems to earn "Arcade Time" and unlock fun mini-games:
  - **Catch the Ball**: A fast-paced clicking game.
  - **Scratch to Win**: Reveal hidden prizes and badges.
  - **Memory Match**: A brain-boosting icon matching game.
  - **Tic-Tac-Toe**: Play against a smart AI or a friend.
  - **Hangman**: Guess from a database of 400+ words with AI-generated hints.
- **Parental Controls**: Set session timers to encourage healthy digital habits and outdoor play.
- **Interactive Scratchpad**: Use the built-in drawing canvas to work through tough problems.
- **Fun Facts**: Click the Sun icon to learn amazing trivia about animals and the world.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/)
- **AI Engine**: [Firebase Genkit](https://firebase.google.com/docs/genkit)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/)
- **Math Logic**: [Math.js](https://mathjs.org/)
- **Icons**: [Lucide React](https://lucide.dev/)

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- A Google Gemini API Key (set as `GOOGLE_GENAI_API_KEY` or `GEMINI_API_KEY` in `.env`)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/sumonrh/MathWhiz.git
   cd MathWhiz
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file and add your API key:
   ```env
   GOOGLE_GENAI_API_KEY=your_api_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📤 Pushing to GitHub

Run the following commands in your terminal to push this project to your repository:

```bash
git init
git add .
git commit -m "Initial commit of Math Whiz"
git branch -M main
# If origin already exists, use set-url:
git remote set-url origin https://github.com/sumonrh/MathWhiz.git || git remote add origin https://github.com/sumonrh/MathWhiz.git
git push -u origin main
```

## 👨‍👩‍👧 Credits

This app was inspired by a brilliant 3rd-grade student, Arya, who wanted to share the joy of math with kids everywhere.

---
Built with Firebase Studio.