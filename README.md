# Agentic QA Orchestrator

An intelligent, AI-powered game QA analysis platform that transforms Game Design Documents (GDD) into comprehensive QA plans, risk assessments, and deployment readiness evaluations.

## Architecture

```
game_qa_pp/
├── agentic-qa-orchestrator.html    # Refactored frontend (empty state + dynamic rendering)
├── agentic-qa-orchestrator-old.html # Backup of original demo version
├── test_gdd.txt                     # Sample GDD for testing
└── backend/
    ├── app.py                       # Flask main application
    ├── requirements.txt             # Python dependencies
    ├── .env.example                 # Environment configuration template
    ├── uploads/                     # Temporary file uploads
    ├── routes/
    │   ├── __init__.py
    │   └── gdd_routes.py           # GDD analysis endpoints
    ├── services/
    │   ├── __init__.py
    │   ├── gdd_analyzer.py         # Legacy OpenAI integration
    │   └── groq_analyzer.py        # Groq integration
    └── utils/
        ├── __init__.py
        └── file_extraction.py      # File format support (TXT, MD, PDF, DOCX)
```

## Features

### Frontend
- **Empty State**: Minimal, clean interface that activates only after user action
- **Processing Animation**: Visual pipeline showing analysis stages in real-time
- **Dynamic Rendering**: UI populated entirely based on AI-generated analysis
- **Context-Aware**: Only shows relevant content derived from uploaded GDD

### Backend
- **Multi-Format Support**: Handles TXT, MD, PDF, and DOCX files
- **Groq Integration**: Uses Groq's OpenAI-compatible API for intelligent GDD analysis
- **Structured JSON Output**: Generates organized data for:
  - Gameplay systems
  - QA coverage plans (by category)
  - Jira tickets
  - Risk analysis
  - Deployment readiness scores

### Analysis Output
1. **Gameplay Systems** - Detected systems with complexity and risk assessment
2. **QA Coverage Plans** - Categorized test cases (Combat, Inventory, Multiplayer, UI)
3. **Jira Tickets** - Generated tickets with severity, description, and assignment
4. **Risk Analysis** - Identified risks, risk scores, and critical areas
5. **Deployment Readiness** - Readiness score, blockers, and recommendations
6. **Key Findings** - Summary insights from analysis

## Setup & Configuration

### Prerequisites
- Python 3.8+
- Node.js 18+ (for Next.js frontend)
- npm or yarn
- Groq API key (free from https://console.groq.com/keys)

### 1. Get a Groq API Key

1. Visit https://console.groq.com/keys
2. Sign up or log in (GitHub/Google recommended)
3. Copy your free API key (you get 30K requests/month free tier)

### 2. Configure Backend

1. **Create `.env.local` in the root directory** (same level as `package.json`):
   ```bash
   # .env.local
   GROQ_API_KEY=your_actual_groq_api_key_here
   ```
   
   This is the ONLY configuration needed. Both frontend and backend will read from this file.

2. **Verify Flask dependencies** (in `backend/requirements.txt`):
   ```
   Flask==3.0.0
   flask-cors==4.0.0
   PyPDF2==3.0.1
   python-docx==0.8.11
   python-multipart==0.0.6
   ```
   
   Install them: `pip install -r backend/requirements.txt`

### 3. Start the Services

**Terminal 1 - Backend (Flask):**
```bash
cd backend
python app.py
```
Runs on: `http://localhost:5000`

**Terminal 2 - Frontend (Next.js):**
```bash
npm run dev
```
Runs on: `http://localhost:3000`

### 4. Upload a GDD

1. Navigate to `http://localhost:3000`
2. Click "Upload GDD" or drag-drop a file
3. Supported formats: `.txt`, `.md`, `.pdf`, `.docx`, `.doc`
4. Wait for analysis to complete (typically 3-10 seconds)

## API Key Security

**IMPORTANT**: The API key is handled securely:

✅ **Stored in `.env.local`** - Never committed to git  
✅ **Read server-side only** - Never exposed to browser  
✅ **Not sent in headers** - Used internally by Next.js and Flask  
✅ **Encrypted transmission** - Only server-to-Groq communication  

**Never do:**
- ❌ Paste API key in browser field
- ❌ Commit `.env.local` to git
- ❌ Share your API key with others

## Usage Workflow

### 1. Upload a GDD

The application accepts multiple file formats:

- **PDF** - Game Design Documents in PDF format
- **DOCX** - Microsoft Word documents  
- **TXT** - Plain text specifications
- **MD** - Markdown documentation

### 2. Automatic Processing

When you upload a file:

```
Upload → Extract → Clean → Truncate → Analyze → Generate UI
```

Processing stages visible to user:
- "Uploading document..." (file transfer)
- "Extracting text..." (PDF/DOCX parsing)
- "Parsing gameplay systems..." (Groq analysis)
- "Generating QA workflows..." (planning)
- "Building Jira tasks..." (ticket generation)
- "Calculating deployment intelligence..." (risk analysis)

### 3. View Results

The application automatically displays:

1. **Gameplay Systems** - Extracted systems with complexity/risk scores
2. **QA Coverage Plans** - Test cases organized by system
3. **Jira Issues** - Ready-to-import tickets with severity
4. **Risk Analysis** - Identified risks and mitigation
5. **Deployment Readiness** - Go/no-go recommendations
6. **Operations Feed** - Real-time analysis log

### 4. Text Processing Pipeline

For each uploaded file:

- **Extract**: Format-specific extraction (PyPDF2 for PDF, python-docx for DOCX)
- **Clean**: Remove binary garbage, non-printable characters
- **Truncate**: Limit to 15,000 chars (Groq token limit)
- **Validate**: Ensure minimum content length (20+ chars)
- **Analyze**: Send cleaned text to Groq API
- **Generate**: Create structured QA analysis response

## API Endpoints

### Health Check
```bash
GET /api/health
```
Response: `{ "status": "ok", "service": "GDD Analysis API" }`

### Analyze GDD
```bash
POST /api/analyze-gdd
Content-Type: multipart/form-data

Body:
  - file: <GDD file (PDF, DOCX, TXT, or MD)>
```

Response (success):
```json
{
  "success": true,
  "fileName": "my_gdd.pdf",
  "fileType": "PDF",
  "contentLength": 8500,
  "analysis": {
    "pipeline": [...],
    "systems": [...],
    "coveragePlans": [...],
    "jiraIssues": [...],
    "deployment": {...}
  }
}
```

Response (error):
```json
{
  "success": false,
  "error": "Groq API key not configured. Set GROQ_API_KEY in .env.local"
}
```

## Configuration

### Environment Variables (`.env.local`)
```bash
# Required
GROQ_API_KEY=gsk_xxx...           # Your Groq API key from https://console.groq.com/keys

# Optional
GROQ_API_URL=https://api.groq.com/openai/v1/chat/completions
GROQ_MODEL=llama-3.3-70b-versatile
```

### File Upload Limits
- Maximum file size: **25 MB**
- Extracted text limit: **15,000 characters** (automatically truncated)
- Supported formats: TXT, MD, PDF, DOCX

## UI States

### 1. Empty State (Initial)
- Hero section with description
- Upload zone with drag-and-drop support
- Browse files button
- Minimal, clean interface

### 2. Processing State
- Animated processing icon
- Pipeline stages with real-time status
- Stage animations:
  - Parsing document
  - Extracting gameplay systems
  - Generating QA coverage
  - Creating Jira tickets
  - Analyzing risks
  - Calculating deployment readiness

### 3. Generated State
- Complete operational dashboard
- All sections populated with AI-generated data
- Dynamic content based on uploaded GDD
- Contextual insights and recommendations

## Error Handling

The application handles various error scenarios:
- Invalid file formats
- Empty documents
- API key validation
- Network errors
- OpenAI API failures
- Graceful fallbacks with structured defaults

## Development

### File Extraction
The backend uses:
- **PyPDF2**: PDF text extraction
- **python-docx**: DOCX file parsing
- **Plain text**: Direct file reading for TXT/MD

### OpenAI Prompting
The analyzer uses a structured prompt that requests specific JSON output format:
- Gameplay systems with complexity and risk assessment
- QA coverage organized by game systems
- JIRA ticket recommendations
- Risk analysis and scoring
- Deployment readiness evaluation

### CORS Support
Frontend and backend communicate via CORS. Configured for:
- `http://localhost:8000`
- `http://localhost:5000`
- `http://127.0.0.1:8000`

## Testing

### Test with Sample GDD
Use the included `test_gdd.txt` file to test the workflow:
1. Upload the file through the UI
2. Observe the analysis pipeline
3. Review generated content

### API Testing
```bash
# Using curl
curl -X POST http://localhost:5000/api/analyze-gdd \
  -H "X-OpenAI-Key: sk-xxx..." \
  -F "file=@test_gdd.txt"
```

## Performance

- **File extraction**: < 1s for typical GDD (up to 25MB)
- **OpenAI analysis**: 2-5s depending on content size
- **UI rendering**: < 500ms
- **Total pipeline**: ~5-8 seconds average

## Troubleshooting

### "OpenAI API key not provided"
- Ensure API key is entered in the navbar
- Check that key is valid on OpenAI dashboard
- Verify key has sufficient credits

### "CORS error" or "Failed to fetch"
- Ensure Flask backend is running on port 5000
- Check that both frontend and backend are started
- Verify firewall isn't blocking localhost:5000

### "File extraction failed"
- Check file isn't corrupted
- Verify file format is supported (TXT, MD, PDF, DOCX)
- Ensure file is under 25MB
- Try a different file format

### "Analysis returned invalid JSON"
- OpenAI API response may have varied
- Check OpenAI API status
- Try with a shorter GDD document
- Verify API key has sufficient quota

## Future Enhancements

- GitHub repository integration
- JIRA direct integration for ticket creation
- Build log analysis
- Performance profiling
- Trend analysis across multiple GDD versions
- Export to PDF/HTML reports
- Team collaboration features
- Custom analysis templates

## License

Internal - Agentic QA Orchestrator

## Support

For issues or questions, check the error messages in browser console and Flask server logs.
