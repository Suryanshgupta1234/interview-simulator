# 🎯 Interview Simulator

A full-stack mock interview preparation platform built with **React + TypeScript + Vite**. Practice real interview rounds with AI-powered feedback, speech recognition, and timed sessions.

---

## 🚀 Live Demo

👉 [https://Suryanshgupta1234.github.io/interview-simulator](https://Suryanshgupta1234.github.io/interview-simulator)

---

## ✨ Features

- 🎤 **Speech Recognition** — Answer questions verbally using your microphone
- ⏱️ **Timed Rounds** — Each round is time-boxed to simulate real interview pressure
- 🧠 **Multiple Round Types:**
  - Aptitude Round
  - Technical Round
  - HR Round
  - Managerial Round
  - Group Discussion Round
- 📋 **Feedback Panel** — Get instant feedback after each round
- 📷 **Camera Feed** — Optional webcam support for a realistic experience
- 🔄 **Context-based State Management** — Smooth flow between interview rounds

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | UI Framework |
| TypeScript | Type Safety |
| Vite | Build Tool |
| Web Speech API | Voice Recognition |
| CSS Modules | Styling |

---

## 📁 Project Structure

```
interview-simulator/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── CameraFeed.tsx
│   │   ├── FeedbackPanel.tsx
│   │   └── InterviewLayout.tsx
│   ├── context/
│   │   └── InterviewContext.tsx
│   ├── pages/
│   │   ├── AptitudeRound.tsx
│   │   ├── GroupDiscussionRound.tsx
│   │   ├── HRRound.tsx
│   │   ├── ManagerialRound.tsx
│   │   └── TechnicalRound.tsx
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js v18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Suryanshgupta1234/interview-simulator.git

# Navigate into the project
cd interview-simulator

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📦 Build & Deploy

```bash
# Build for production
npm run build

# Deploy to GitHub Pages
npm run deploy
```

---

## 🎮 How to Use

1. **Start** the app and select an interview round
2. **Allow** microphone (and optionally camera) access
3. **Listen** to the question and answer verbally or by typing
4. **Submit** your answer before the timer runs out
5. **Review** feedback at the end of each round
6. **Proceed** to the next round until all are complete

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you'd like to change.

```bash
# Create a new branch
git checkout -b feature/your-feature-name

# Commit your changes
git commit -m "Add: your feature description"

# Push to GitHub
git push origin feature/your-feature-name
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Suryansh Gupta**  
GitHub: [@Suryanshgupta1234](https://github.com/Suryanshgupta1234)

---

> ⭐ If you found this project helpful, please give it a star on GitHub!
