/**
 * BriefGen AI Backend Server
 * 
 * Express.js server that provides PDF analysis capabilities using LangChain and OpenAI.
 * Handles file uploads, processes PDFs, and returns structured analysis results.
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const { analyzeDocument } = require('./services/analysisService');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 8080;

/**
 * Middleware Configuration
 */

// CORS configuration for frontend communication
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

/**
 * Multer Configuration for File Uploads
 * 
 * Configured to store files in memory for processing
 * Includes file validation for PDF documents
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only PDF files
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

/**
 * Health Check Endpoint
 * 
 * Simple endpoint to verify server is running
 */
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

/**
 * Document Analysis Endpoint
 * 
 * POST /api/analyze
 * 
 * Accepts a PDF file upload and returns structured analysis results.
 * Uses LangChain service to process the document with OpenAI.
 */
app.post('/api/analyze', upload.single('pdf'), async (req, res) => {
  try {
    // Validate file upload
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please upload a PDF file'
      });
    }

    // Validate Google API key
    if (!process.env.GOOGLE_API_KEY) {
      console.error('Google API key not configured');
      return res.status(500).json({
        error: 'Service configuration error',
        message: 'AI service is not properly configured'
      });
    }

    console.log(`Processing PDF: ${req.file.originalname} (${req.file.size} bytes)`);

    // Process the document using LangChain service
    const analysisResult = await analyzeDocument(req.file.buffer);

    // Log successful analysis
    console.log('Analysis completed successfully');

    // Return structured results
    res.json(analysisResult);

  } catch (error) {
    console.error('Analysis error:', error);

    // Handle different types of errors
    if (error.message.includes('API key')) {
      return res.status(401).json({
        error: 'Authentication error',
        message: 'Invalid or missing Google API key'
      });
    }

    if (error.message.includes('rate limit')) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: 'Too many requests. Please try again later.'
      });
    }

    if (error.message.includes('PDF')) {
      return res.status(400).json({
        error: 'PDF processing error',
        message: 'Unable to process the PDF file. Please ensure it\'s not corrupted or password-protected.'
      });
    }

    // Generic error response
    res.status(500).json({
      error: 'Analysis failed',
      message: 'An error occurred while analyzing the document. Please try again.'
    });
  }
});

/**
 * Error Handling Middleware
 */

// Handle Multer errors (file upload issues)
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large',
        message: 'File size must be less than 10MB'
      });
    }
  }
  
  if (error.message === 'Only PDF files are allowed') {
    return res.status(400).json({
      error: 'Invalid file type',
      message: 'Please upload a PDF file only'
    });
  }

  next(error);
});

// Handle 404 errors
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `The endpoint ${req.method} ${req.originalUrl} does not exist`
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: 'An unexpected error occurred'
  });
});

/**
 * Server Startup
 */
app.listen(PORT, () => {
  console.log(`🚀 BriefGen AI Backend Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📄 API endpoint: http://localhost:${PORT}/api/analyze`);
  
  // Validate required environment variables
  if (!process.env.GOOGLE_API_KEY) {
    console.warn('⚠️  Warning: GOOGLE_API_KEY not set. Analysis will fail.');
  } else {
    console.log('✅ Google API key configured');
  }
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});
