# 💬 SpendChat - Talk to Your Spends

A modern Progressive Web App (PWA) for expense tracking with AI-powered conversational interface.

![SpendChat](https://img.shields.io/badge/PWA-Ready-success)
![React](https://img.shields.io/badge/React-18-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8)

## ✨ Features

### 🎯 Core Features
- **Payment History**: Beautiful transaction list with category-wise spending
- **AI Chat Interface**: Talk to your expenses with natural language
- **Smart Insights**: Get spending summaries and patterns
- **PWA Ready**: Installable on mobile and desktop
- **Offline Support**: Works even without internet

### 🎨 UI/UX Features
- **Smooth Animations**: Framer Motion powered transitions
- **Modern Design**: Clean, intuitive interface with Tailwind CSS
- **Responsive**: Works seamlessly on all devices
- **Interactive**: Hover effects, click animations, and smooth scrolling

## 🚀 Quick Start

### Installation

```bash
# Navigate to project
cd expense-chat-app

# Install dependencies (already done)
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build
npm run preview
```

## 📱 How to Install as PWA

### On Mobile (Chrome/Safari)
1. Open the app in your browser
2. Look for "Add to Home Screen" prompt
3. Click "Add" or "Install"
4. App icon appears on your home screen

### On Desktop (Chrome/Edge)
1. Open the app in your browser
2. Look for install icon (⊕) in address bar
3. Click "Install"
4. App opens in its own window

## 🏗️ Project Structure

```
expense-chat-app/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── Header.jsx           # App header with balance
│   │   ├── transactions/
│   │   │   ├── SearchBar.jsx        # Search & filter UI
│   │   │   ├── TransactionList.jsx  # Monthly transaction list
│   │   │   └── TransactionItem.jsx  # Individual transaction card
│   │   └── chat/
│   │       ├── ChatButton.jsx       # Floating chat trigger
│   │       ├── ChatModal.jsx        # Chat overlay with AI
│   │       ├── ChatMessage.jsx      # Message bubble component
│   │       └── ChatInput.jsx        # Message input field
│   ├── data/
│   │   └── mockTransactions.js      # Sample transaction data
│   ├── utils/
│   │   └── formatters.js            # Currency & date formatters
│   ├── App.jsx                      # Main app component
│   ├── main.jsx                     # App entry point
│   └── index.css                    # Global styles + Tailwind
├── public/                          # Static assets
├── index.html                       # HTML template
├── vite.config.js                   # Vite + PWA config
├── tailwind.config.js               # Tailwind configuration
└── package.json                     # Dependencies
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Animation library
- **Lucide React** - Icon library
- **date-fns** - Date formatting

### PWA
- **vite-plugin-pwa** - PWA plugin
- **Workbox** - Service worker & caching

## 💡 Features Breakdown

### 1. Payment History Screen
- Transaction list with categories
- Search functionality
- Filter options
- Monthly spending summary
- Real-time balance display

### 2. Chat Interface
- Floating "Talk to your spends" button
- Smooth modal animation
- Bot responses with mock AI
- Suggested questions
- Conversation history
- Auto-scroll to latest message

### 3. Smart Responses (Mock)
The chatbot currently responds to:
- Food expenses queries
- Travel expenses queries
- Total spending questions
- Saving tips requests

### 4. PWA Features
- Installable on any device
- Offline support
- Fast loading with caching
- App-like experience
- Push notification ready (future)

## 🎨 Design Highlights

### Color Palette
- **Primary**: Blue gradient (#60a5fa → #0ea5e9)
- **Accent**: Purple (#a855f7)
- **Success**: Green (#10b981)
- **Danger**: Red (#ef4444)

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 400, 500, 600, 700, 800

### Animations
- Page load stagger animations
- Hover effects on all interactive elements
- Smooth modal transitions
- Icon rotate on hover
- Pulsing balance indicator

## 🔮 Future Enhancements

### Phase 2 Features
- [ ] Real transaction data integration
- [ ] Actual LLM integration (OpenAI/Gemini)
- [ ] User authentication
- [ ] Cloud sync
- [ ] Data visualization (charts/graphs)
- [ ] Budget tracking
- [ ] Receipt scanning
- [ ] Expense categories management
- [ ] Multi-currency support
- [ ] Export to Excel/PDF

### AI Enhancements
- [ ] Natural language understanding
- [ ] Spending predictions
- [ ] Budget recommendations
- [ ] Bill reminders
- [ ] Anomaly detection

## 📝 Development Notes

### Code Quality
- Clean component structure
- Proper separation of concerns
- Reusable utility functions
- No linter errors
- Responsive design patterns

### Performance
- Optimized animations
- Lazy loading ready
- Code splitting capable
- PWA caching strategy
- Fast initial load

## 🤝 Contributing

This is a learning project. Feel free to:
1. Fork the repository
2. Create feature branch
3. Make improvements
4. Submit pull request

## 📄 License

MIT License - feel free to use this project for learning!

## 🎉 Acknowledgments

- Design inspired by modern fintech apps
- Icons by Lucide
- Animations by Framer Motion
- Built with ❤️ using React & Tailwind

---

**Built by Daksh Gupta** | November 2025
