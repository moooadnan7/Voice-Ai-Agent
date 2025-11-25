# 🎙️ Voice AI Agent

A full-stack **real-time voice AI agent** powered by **LiveKit**, **Google Gemini 2.0**, and **RAG (Retrieval-Augmented Generation)**. Have natural voice conversations with an AI that has access to your custom knowledge base.

![Voice AI Agent](https://img.shields.io/badge/Voice-AI%20Agent-blueviolet?style=for-the-badge)
![LiveKit](https://img.shields.io/badge/LiveKit-Real--time-blue?style=for-the-badge)
![Gemini](https://img.shields.io/badge/Gemini-2.0-orange?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge)

## ✨ Features

### 🎯 Core Capabilities
- **🗣️ Real-time Voice Conversations** - Low-latency audio streaming via LiveKit
- **🤖 AI-Powered Responses** - Google Gemini 2.0 Flash for natural language understanding
- **📚 Knowledge Base Integration** - RAG system retrieves relevant context from your documents
- **🎨 Beautiful Modern UI** - Glassmorphism design with smooth animations
- **📊 Audio Visualization** - Real-time visual feedback during conversations
- **🔄 Async Architecture** - Efficient handling of concurrent operations

### 🎨 Frontend Features
- Modern, premium UI with glassmorphism effects
- Real-time audio visualizer
- Connection status indicators
- Microphone controls
- Responsive design
- Smooth animations and transitions

### ⚙️ Backend Features
- LiveKit room management
- Gemini 2.0 streaming integration
- FAISS vector search for RAG
- Thread-safe async operations
- Graceful error handling
- Event loop protection

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         User Browser                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │          React Frontend (Vite + LiveKit)               │ │
│  │  • Voice Input/Output  • Audio Visualizer              │ │
│  └────────────────────────────────────────────────────────┘ │
└───────────────────────────┬─────────────────────────────────┘
                            │ WebSocket (Audio Stream)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      LiveKit Server                          │
│              (Real-time Audio Routing)                       │
└───────────────────────────┬─────────────────────────────────┘
                            │ Audio Stream
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Python Backend Agent                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Agent.py   │  │    Rag.py    │  │  config.py   │      │
│  │              │  │              │  │              │      │
│  │ • LiveKit    │  │ • FAISS      │  │ • API Keys   │      │
│  │ • Gemini     │  │ • Embeddings │  │ • Settings   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└───────────────────────────┬─────────────────────────────────┘
                            │ API Calls
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Google Gemini 2.0                         │
│              (AI Response Generation)                        │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
Voice Ai Agent/
├── Backend/
│   ├── Agent.py              # Main agent with LiveKit & Gemini
│   ├── Rag.py               # RAG system with FAISS
│   ├── config.py            # Configuration & API keys
│   ├── requirements.txt     # Python dependencies
│   ├── knowledge_base/
│   │   └── docs.txt        # Knowledge base documents
│   └── README.md           # Backend documentation
│
├── Frontend/
│   └── scr/
│       ├── App.jsx          # Main React component
│       ├── livekit.js       # LiveKit service
│       ├── index.css        # Styles & design system
│       ├── index.html       # HTML entry point
│       ├── main.jsx         # React entry point
│       ├── package.json     # Node dependencies
│       ├── vite.config.js   # Vite configuration
│       └── README.md        # Frontend documentation
│
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+** - For backend
- **Node.js 16+** - For frontend
- **Google Gemini API Key** - [Get it here](https://makersuite.google.com/app/apikey)
- **LiveKit Account** - [Sign up here](https://cloud.livekit.io) OR run locally with Docker

### 1️⃣ Backend Setup

```bash
# Navigate to Backend
cd Backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure API keys in config.py
# Edit config.py with your credentials

# Run the agent
python Agent.py
```

**See [Backend/README.md](Backend/README.md) for detailed instructions.**

### 2️⃣ Frontend Setup

```bash
# Navigate to Frontend
cd Frontend/scr

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend will open at http://localhost:3000**

**See [Frontend/README.md](Frontend/README.md) for detailed instructions.**

## 🎯 How to Use

### Step 1: Start the Backend
```bash
cd Backend
venv\Scripts\activate  # Activate virtual environment
python Agent.py
```

The agent will connect to LiveKit and wait for connections.

### Step 2: Start the Frontend
```bash
cd Frontend/scr
npm run dev
```

Browser will open at http://localhost:3000

### Step 3: Connect & Talk

1. **Enter LiveKit Token** - Get from LiveKit dashboard or generate from backend
2. **Click "Connect to Agent"** - Establishes connection
3. **Click Microphone Button** - Start talking
4. **Have a Conversation!** - AI responds with voice

## 🔑 Configuration

### Backend Configuration (`Backend/config.py`)

```python
# Google Gemini API Key
GEMINI_API_KEY = "your-gemini-api-key"

# LiveKit Credentials
LIVEKIT_API_KEY = "your-livekit-api-key"
LIVEKIT_API_SECRET = "your-livekit-api-secret"
LIVEKIT_URL = "wss://your-server.livekit.cloud"
```

### Knowledge Base (`Backend/knowledge_base/docs.txt`)

Add your documents (one per line):
```
Your company provides 24/7 customer support.
We offer free shipping on orders over $50.
Returns are accepted within 30 days of purchase.
```

## 🐳 Running LiveKit Locally (Recommended)

Avoid quota limits by running LiveKit server locally:

### Create `docker-compose.yml`:

```yaml
version: '3.9'
services:
  livekit:
    image: livekit/livekit-server:latest
    command: --dev
    ports:
      - "7880:7880"
      - "7881:7881"
      - "7882:7882/udp"
    environment:
      - LIVEKIT_KEYS=devkey:secret
```

### Start LiveKit:

```bash
docker-compose up -d
```

### Update Configuration:

```python
# Backend/config.py
LIVEKIT_API_KEY = "devkey"
LIVEKIT_API_SECRET = "secret"
LIVEKIT_URL = "ws://localhost:7880"
```

## 🛠️ Technology Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI framework |
| **Vite** | Build tool & dev server |
| **LiveKit Client** | Real-time audio streaming |
| **Modern CSS** | Glassmorphism & animations |

### Backend
| Technology | Purpose |
|------------|---------|
| **Python 3.8+** | Backend runtime |
| **LiveKit** | Real-time communication |
| **Google Gemini 2.0** | AI language model |
| **FAISS** | Vector similarity search |
| **Sentence Transformers** | Text embeddings |
| **AsyncIO** | Async operations |

## 🔧 Troubleshooting

### "Event loop is closed" Error
✅ **Fixed!** The code uses `asyncio.to_thread()` for blocking operations.

### "You exceeded your current quota"
**Solution 1:** Upgrade LiveKit Cloud plan  
**Solution 2:** Run LiveKit locally with Docker (unlimited, free)

### Frontend Not Connecting
- Ensure backend is running
- Check LiveKit token is valid
- Verify LiveKit URL is correct
- Check browser console for errors

### No Audio Output
- Grant microphone permissions in browser
- Check browser audio settings
- Verify agent is connected to LiveKit
- Check browser console for track subscription events

### Import Errors (Backend)
Make sure virtual environment is activated:
```bash
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux
```

## 📊 How It Works

1. **User speaks** → Audio captured by frontend
2. **Audio sent to LiveKit** → Streamed to backend agent
3. **Agent receives audio** → Forwards to Gemini
4. **Gemini transcribes** → Extracts text from audio
5. **RAG retrieval** → Searches knowledge base for context
6. **Context sent to Gemini** → Enhances AI response
7. **Gemini generates response** → Audio response created
8. **Audio streamed back** → User hears AI response

## 🎨 Customization

### Change AI Model
Edit `Backend/Agent.py`:
```python
async with client.aio.live.connect(
    model="models/gemini-2.0-flash-exp",  # Change model here
    config=config
) as gsession:
```

### Modify UI Colors
Edit `Frontend/scr/index.css`:
```css
:root {
  --primary: hsl(260, 100%, 65%);  /* Change primary color */
  --accent: hsl(320, 100%, 65%);   /* Change accent color */
}
```

### Adjust RAG Retrieval
Edit `Backend/Rag.py`:
```python
def get_context(query, top_k=3):  # Retrieve more documents
    # ...
```

## 🔐 Security Best Practices

- ✅ Never commit `config.py` with real API keys
- ✅ Add `config.py` to `.gitignore`
- ✅ Use environment variables in production
- ✅ Rotate API keys regularly
- ✅ Use HTTPS in production
- ✅ Implement rate limiting
- ✅ Validate user inputs

## 📈 Performance Tips

1. **Use Local LiveKit** - Reduces latency and costs
2. **Optimize Knowledge Base** - Keep documents concise and relevant
3. **Adjust Embedding Model** - Balance quality vs. speed
4. **Enable Caching** - Cache frequent queries
5. **Use Production Build** - `npm run build` for frontend

## 🚀 Deployment

### Backend Deployment
- Deploy to AWS EC2, Google Cloud, or Azure
- Use environment variables for secrets
- Set up monitoring and logging
- Configure firewall rules

### Frontend Deployment
```bash
cd Frontend/scr
npm run build
```
Deploy `dist/` folder to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- GitHub Pages

## 📚 Documentation

- **[Backend README](Backend/README.md)** - Detailed backend documentation
- **[Frontend README](Frontend/README.md)** - Detailed frontend documentation
- **[LiveKit Docs](https://docs.livekit.io)** - LiveKit documentation
- **[Gemini API Docs](https://ai.google.dev/docs)** - Google Gemini documentation

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

[Add your license here]

## 🙏 Acknowledgments

- **LiveKit** - Real-time communication infrastructure
- **Google Gemini** - Advanced AI language model
- **FAISS** - Efficient vector search
- **Sentence Transformers** - Text embedding models

## 📞 Support

For issues or questions:
- Check the troubleshooting sections
- Review component-specific READMEs
- Open an issue on GitHub
- Check LiveKit and Gemini documentation

---

**Built with ❤️ using LiveKit, Google Gemini, React, and Python**
