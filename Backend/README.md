# Voice AI Agent Backend

A Python-based voice AI agent that combines **LiveKit** for real-time voice communication with **Google Gemini 2.0** for intelligent responses, enhanced by **RAG (Retrieval-Augmented Generation)** for context-aware answers.

## 🎯 Features

- **Real-time Voice Communication**: LiveKit integration for low-latency audio streaming
- **AI-Powered Responses**: Google Gemini 2.0 Flash for natural conversations
- **RAG System**: Retrieves relevant context from knowledge base using FAISS
- **Async Architecture**: Efficient handling of concurrent audio streams
- **Event Loop Protection**: Thread-safe blocking operations

## 📁 Project Structure

```
Backend/
├── Agent.py              # Main agent with LiveKit & Gemini integration
├── Rag.py               # RAG system with FAISS vector search
├── config.py            # Configuration (API keys, LiveKit credentials)
├── requirements.txt     # Python dependencies
├── knowledge_base/
│   └── docs.txt        # Knowledge base documents (one per line)
└── README.md           # This file
```

## 🚀 Setup Instructions

### 1. Create Virtual Environment

```bash
# Navigate to Backend directory
cd Backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure API Keys

Edit `config.py` with your credentials:

```python
# Google Gemini API Key
GEMINI_API_KEY = "your-gemini-api-key"

# LiveKit Credentials
LIVEKIT_API_KEY = "your-livekit-api-key"
LIVEKIT_API_SECRET = "your-livekit-api-secret"
LIVEKIT_URL = "wss://your-server.livekit.cloud"
```

#### Getting API Keys:

**Google Gemini API Key:**
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy and paste into `config.py`

**LiveKit Credentials:**
- **Option 1 (Cloud)**: Sign up at [LiveKit Cloud](https://cloud.livekit.io)
- **Option 2 (Local)**: Run LiveKit server locally with Docker (see below)

### 4. Prepare Knowledge Base

Edit `knowledge_base/docs.txt` and add your documents (one per line):

```
Your company provides 24/7 customer support.
We offer free shipping on orders over $50.
Returns are accepted within 30 days of purchase.
```

### 5. Run the Agent

```bash
python Agent.py
```

The agent will:
1. Connect to LiveKit room
2. Initialize Gemini streaming session
3. Wait for user audio input
4. Retrieve relevant context from knowledge base
5. Generate and stream AI responses

## 📚 Component Details

### Agent.py

Main application that orchestrates:
- **LiveKit Connection**: Manages room connection and audio tracks
- **Gemini Integration**: Streams audio to/from Gemini 2.0
- **RAG Integration**: Fetches context for user queries
- **Async Handlers**: Separate handlers for Gemini responses and user audio

**Key Features:**
- Thread-safe `get_context()` calls using `asyncio.to_thread()`
- Graceful shutdown handling
- Error recovery for event loop issues

### Rag.py

RAG (Retrieval-Augmented Generation) system:
- **Embedding Model**: `sentence-transformers/all-MiniLM-L6-v2`
- **Vector Store**: FAISS for efficient similarity search
- **Context Retrieval**: Returns top-k relevant documents

**How it works:**
1. Loads documents from `knowledge_base/docs.txt`
2. Embeds all documents using transformer model
3. Stores embeddings in FAISS index
4. On query: embeds query, searches index, returns relevant docs

### config.py

Configuration file containing:
- `GEMINI_API_KEY`: Google Gemini API key
- `LIVEKIT_API_KEY`: LiveKit API key
- `LIVEKIT_API_SECRET`: LiveKit API secret
- `LIVEKIT_URL`: LiveKit server WebSocket URL

## 🐳 Running LiveKit Locally (Optional)

If you want to avoid quota limits, run LiveKit server locally:

### Prerequisites
- Docker Desktop installed

### Steps

1. **Create `docker-compose.yml`:**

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

2. **Start LiveKit:**

```bash
docker-compose up -d
```

3. **Update `config.py`:**

```python
LIVEKIT_API_KEY = "devkey"
LIVEKIT_API_SECRET = "secret"
LIVEKIT_URL = "ws://localhost:7880"
```

## 🔧 Troubleshooting

### "Event loop is closed" Error

**Fixed!** The code now uses `asyncio.to_thread()` to run blocking operations (like `get_context()`) in a thread pool, preventing event loop blocking.

### "You exceeded your current quota"

This is a LiveKit Cloud quota issue:
- **Solution 1**: Upgrade your LiveKit Cloud plan
- **Solution 2**: Run LiveKit locally with Docker (unlimited, free)

### Import Errors

Make sure you've activated the virtual environment:
```bash
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux
```

### FAISS/Torch Issues

If you encounter issues with FAISS or PyTorch:
```bash
pip install --upgrade faiss-cpu torch transformers
```

## 📊 Dependencies

| Package | Purpose |
|---------|---------|
| `livekit` | Real-time voice communication |
| `google-genai` | Google Gemini AI integration |
| `faiss-cpu` | Vector similarity search |
| `sentence-transformers` | Text embedding models |
| `transformers` | Hugging Face transformers |
| `numpy` | Numerical operations |
| `torch` | PyTorch (transformer backend) |

## 🎓 How It Works

1. **User speaks** → Audio captured by frontend
2. **Audio sent to LiveKit** → Streamed to backend agent
3. **Agent receives audio** → Forwards to Gemini
4. **Gemini transcribes** → Extracts text from audio
5. **RAG retrieval** → Searches knowledge base for context
6. **Context sent to Gemini** → Enhances AI response
7. **Gemini generates response** → Audio response created
8. **Audio streamed back** → User hears AI response

## 🔐 Security Notes

- **Never commit `config.py`** with real API keys to version control
- Add `config.py` to `.gitignore`
- Use environment variables for production deployments
- Rotate API keys regularly

## 📝 Customization

### Change Embedding Model

Edit `Rag.py`:
```python
MODEL_NAME = "sentence-transformers/all-mpnet-base-v2"  # Better quality
```

### Adjust Context Retrieval

Edit `Rag.py` `get_context()`:
```python
def get_context(query, top_k=3):  # Retrieve top 3 documents
    # ...
```

### Modify Gemini Configuration

Edit `Agent.py`:
```python
config = {
    "response_modalities": ["AUDIO"],
    "generation_config": {
        "temperature": 0.7,
        "top_p": 0.9
    }
}
```

## 🚀 Next Steps

1. **Expand Knowledge Base**: Add more documents to `knowledge_base/docs.txt`
2. **Improve RAG**: Use better embedding models or chunking strategies
3. **Add Logging**: Implement proper logging for debugging
4. **Deploy**: Deploy to cloud platform (AWS, GCP, Azure)
5. **Scale**: Use Redis for distributed caching

## 📞 Support

For issues or questions:
- Check the [LiveKit Documentation](https://docs.livekit.io)
- Review [Google Gemini API Docs](https://ai.google.dev/docs)
- See `FIXES_SUMMARY.md` for recent bug fixes

## 📄 License

[Add your license here]
