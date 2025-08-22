# BriefGen AI

**Intelligent Document Analysis Platform**

AI-powered PDF analysis system that extracts structured insights from project briefs, RFPs, and technical documents using Google Gemini and LangChain.

## Core Functionality

### Document Processing Pipeline

- **PDF Text Extraction**: Extracts text content from uploaded PDF documents using pdf-parse
- **Text Chunking**: Splits large documents into processable chunks with recursive character splitting
- **AI Analysis**: Processes document content through Google Gemini 2.5 Flash model
- **Structured Output**: Returns JSON-formatted analysis with categorized insights

### Analysis Output Structure

```json
{
  "summary": "Concise project overview and objectives",
  "keyRequirements": ["List of functional and technical requirements"],
  "techStack": ["Technologies, frameworks, and tools identified"],
  "redFlags": ["Potential risks and concerns"]
}
```

### User Interface Features

- **Drag & Drop Upload**: File upload with validation (PDF only, max 10MB)
- **Real-time Progress**: Visual progress indicators during processing
- **Results Display**: Structured presentation of analysis results
- **Export Options**: Copy to clipboard or download as text file

## Technical Architecture

### Frontend Stack

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **shadcn/ui**: Component library

### Backend Stack

- **Node.js + Express**: REST API server
- **LangChain.js**: AI orchestration framework
- **Google Gemini**: Large language model for analysis
- **Multer**: File upload handling

### Processing Flow

```
PDF Upload → File Validation → Text Extraction → Text Chunking →
AI Processing → JSON Parsing → Result Validation → Response
```

## Prerequisites

- Node.js 18+
- Google API Key (free at https://aistudio.google.com/)

## Quick Start

### Installation

```bash
# Clone repository
git clone <repository-url>
cd briefgen-ai

# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Configure environment
cp backend/env.example backend/.env
# Edit backend/.env with your Google API key
```

### Running the Application

```bash
# Start backend (Terminal 1)
cd backend && npm run dev

# Start frontend (Terminal 2)
cd frontend && npm run dev
```

### Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **Health Check**: http://localhost:8080/health

## API Endpoints

### `POST /api/analyze`

Analyzes uploaded PDF document.

**Request:**

- Content-Type: `multipart/form-data`
- Body: PDF file (field name: `pdf`)

**Response:**

```json
{
  "summary": "Project summary...",
  "keyRequirements": ["Requirement 1", "Requirement 2"],
  "techStack": ["Technology 1", "Technology 2"],
  "redFlags": ["Risk 1", "Risk 2"]
}
```

### `GET /health`

Returns server health status.

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

## Configuration

### Environment Variables

```env
# backend/.env
GOOGLE_API_KEY=your_google_api_key_here
PORT=8080
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Processing Configuration

```javascript
// Text splitting
CHUNK_SIZE: 4000;
CHUNK_OVERLAP: 200;
MAX_CHUNKS: 5;

// AI model
MODEL_NAME: "gemini-1.5-flash";
TEMPERATURE: 0.1;
MAX_OUTPUT_TOKENS: 2048;
```

## Docker Deployment

### Build and Run

```bash
# Backend container
cd backend
docker build -t briefgen-ai-backend .
docker run -p 8080:8080 --env-file .env briefgen-ai-backend

# Frontend runs normally
cd frontend && npm run dev
```

### Docker Compose

```yaml
version: "3.8"
services:
  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      - GOOGLE_API_KEY=${GOOGLE_API_KEY}
      - NODE_ENV=production
    restart: unless-stopped
```

## Project Structure

```
briefgen-ai/
├── frontend/                 # Next.js application
│   ├── app/                 # App Router pages
│   ├── components/          # React components
│   │   ├── FileUploader.tsx # File upload component
│   │   └── AnalysisResult.tsx # Results display
│   └── types/               # TypeScript definitions
├── backend/                 # Express API server
│   ├── services/
│   │   └── analysisService.js # LangChain processing
│   └── server.js            # Main server file
└── README.md
```

## Error Handling

### Common Issues

- **Invalid API Key**: Verify Google API key configuration
- **CORS Errors**: Check frontend URL matches backend CORS settings
- **PDF Processing**: Ensure PDF contains extractable text (not image-only)
- **File Size**: Maximum 10MB PDF file limit

### Error Response Format

```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

## Security Features

- File type validation (PDF only)
- File size limits (10MB max)
- CORS configuration
- Memory-only processing (no file storage)
- Input sanitization
- Non-root Docker container

## Performance Considerations

- **Text Chunking**: Optimized for processing efficiency
- **Memory Management**: Files processed in memory, not stored
- **Rate Limiting**: API call optimization
- **Caching**: Result validation and cleanup

---

**Built with Node.js, Next.js, LangChain, and Google Gemini**
