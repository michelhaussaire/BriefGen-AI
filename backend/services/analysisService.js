/**
 * Document Analysis Service
 * 
 * LangChain-powered service for analyzing PDF documents using Google Gemini.
 * Extracts text from PDFs and processes them through an AI pipeline
 * to generate structured analysis results.
 */

const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { PromptTemplate } = require('@langchain/core/prompts');
const { JsonOutputParser } = require('@langchain/core/output_parsers');
const { RunnableSequence } = require('@langchain/core/runnables');
const pdfParse = require('pdf-parse');

/**
 * Configuration Constants
 */
const CONFIG = {
  // Text splitting configuration
  CHUNK_SIZE: 4000,
  CHUNK_OVERLAP: 200,
  
  // Google Gemini model configuration
  MODEL_NAME: 'gemini-1.5-flash', // Free tier model
  TEMPERATURE: 0.1, // Low temperature for consistent results
  MAX_OUTPUT_TOKENS: 2048,
  
  // Processing limits
  MAX_CHUNKS: 5, // Limit chunks to control processing time
};

/**
 * Analysis Prompt Template
 * 
 * Structured prompt that instructs the AI to act as a Senior Project Manager
 * and extract specific information from project documents.
 */
const ANALYSIS_PROMPT = PromptTemplate.fromTemplate(`
You are a Senior Project Manager with expertise in analyzing project briefs, RFPs, and technical documents.

Analyze the following document content and extract key information. Focus on:
1. Project summary and objectives
2. Key functional and technical requirements
3. Technology stack and tools mentioned
4. Potential risks, red flags, or concerns

Document Content:
{text}

Provide your analysis in the following JSON format. Be specific and actionable:

{{
  "summary": "A concise 2-3 sentence summary of the project and its main objectives",
  "keyRequirements": [
    "List of 3-7 most important functional and technical requirements",
    "Focus on specific, measurable requirements",
    "Include both functional and non-functional requirements"
  ],
  "techStack": [
    "List of technologies, frameworks, and tools mentioned",
    "Include programming languages, databases, platforms",
    "Add any specific versions or standards mentioned"
  ],
  "redFlags": [
    "Potential risks, unrealistic expectations, or concerns",
    "Budget/timeline mismatches, unclear requirements",
    "Technical challenges or compatibility issues"
  ]
}}

Guidelines:
- Be specific and avoid generic statements
- Focus on actionable insights
- If information is limited, work with what's available
- Keep each array item concise but informative
- Ensure valid JSON format
`);

/**
 * Extracts text content from PDF buffer
 * 
 * @param {Buffer} pdfBuffer - PDF file buffer
 * @returns {Promise<string>} Extracted text content
 * @throws {Error} If PDF parsing fails
 */
async function extractTextFromPDF(pdfBuffer) {
  try {
    const pdfData = await pdfParse(pdfBuffer);
    
    if (!pdfData.text || pdfData.text.trim().length === 0) {
      throw new Error('PDF appears to be empty or contains no extractable text');
    }

    console.log(`Extracted ${pdfData.text.length} characters from PDF`);
    return pdfData.text;
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
}

/**
 * Splits text into manageable chunks for processing
 * 
 * @param {string} text - Text to split
 * @returns {Promise<string[]>} Array of text chunks
 */
async function splitTextIntoChunks(text) {
  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: CONFIG.CHUNK_SIZE,
    chunkOverlap: CONFIG.CHUNK_OVERLAP,
    separators: ['\n\n', '\n', '. ', ' ', ''],
  });

  const chunks = await textSplitter.splitText(text);
  
  // Limit chunks to control processing time and costs
  const limitedChunks = chunks.slice(0, CONFIG.MAX_CHUNKS);
  
  console.log(`Split text into ${chunks.length} chunks, processing first ${limitedChunks.length}`);
  
  return limitedChunks;
}

/**
 * Creates the LangChain processing pipeline
 * 
 * @returns {RunnableSequence} Configured processing chain
 */
function createAnalysisChain() {
  // Initialize Google Gemini chat model
  const model = new ChatGoogleGenerativeAI({
    modelName: CONFIG.MODEL_NAME,
    temperature: CONFIG.TEMPERATURE,
    maxOutputTokens: CONFIG.MAX_OUTPUT_TOKENS,
    apiKey: process.env.GOOGLE_API_KEY,
  });

  // JSON output parser for structured results
  const outputParser = new JsonOutputParser();

  // Create processing chain
  const chain = RunnableSequence.from([
    ANALYSIS_PROMPT,
    model,
    outputParser,
  ]);

  return chain;
}

/**
 * Validates the analysis result structure
 * 
 * @param {Object} result - Analysis result to validate
 * @returns {Object} Validated and cleaned result
 */
function validateAnalysisResult(result) {
  // Ensure all required fields exist and are arrays
  const validatedResult = {
    summary: result.summary || 'Unable to generate summary from the provided document.',
    keyRequirements: Array.isArray(result.keyRequirements) 
      ? result.keyRequirements.filter(req => req && req.trim()) 
      : ['Requirements could not be extracted from the document.'],
    techStack: Array.isArray(result.techStack) 
      ? result.techStack.filter(tech => tech && tech.trim()) 
      : ['No specific technology stack identified.'],
    redFlags: Array.isArray(result.redFlags) 
      ? result.redFlags.filter(flag => flag && flag.trim()) 
      : [],
  };

  // Ensure minimum content
  if (validatedResult.keyRequirements.length === 0) {
    validatedResult.keyRequirements = ['No specific requirements could be identified.'];
  }

  if (validatedResult.techStack.length === 0) {
    validatedResult.techStack = ['No technology stack specified.'];
  }

  return validatedResult;
}

/**
 * Main document analysis function
 * 
 * Processes a PDF document through the complete analysis pipeline:
 * 1. Extract text from PDF
 * 2. Split into chunks
 * 3. Process through LangChain/OpenAI
 * 4. Return structured results
 * 
 * @param {Buffer} pdfBuffer - PDF file buffer
 * @returns {Promise<Object>} Analysis results
 * @throws {Error} If analysis fails at any step
 */
async function analyzeDocument(pdfBuffer) {
  try {
    console.log('Starting document analysis...');

    // Step 1: Extract text from PDF
    const extractedText = await extractTextFromPDF(pdfBuffer);

    // Step 2: Split text into processable chunks
    const textChunks = await splitTextIntoChunks(extractedText);

    // Step 3: Combine chunks for analysis (or process separately for very large docs)
    const combinedText = textChunks.join('\n\n--- SECTION BREAK ---\n\n');

    // Step 4: Create and run the analysis chain
    const analysisChain = createAnalysisChain();
    
    console.log('Running AI analysis...');
    const rawResult = await analysisChain.invoke({
      text: combinedText,
    });

    // Step 5: Validate and clean the results
    const validatedResult = validateAnalysisResult(rawResult);

    console.log('Analysis completed successfully');
    console.log('Results summary:', {
      summaryLength: validatedResult.summary.length,
      requirementsCount: validatedResult.keyRequirements.length,
      techStackCount: validatedResult.techStack.length,
      redFlagsCount: validatedResult.redFlags.length,
    });

    return validatedResult;

  } catch (error) {
    console.error('Document analysis failed:', error);

    // Handle specific error types - provide demo results for quota errors
    if (error.message.includes('quota') || error.message.includes('429')) {
      console.log('Quota exceeded - returning demo analysis results');
      return generateDemoAnalysis(extractedText);
    }

    if (error.message.includes('API key') || error.message.includes('GOOGLE_API_KEY')) {
      throw new Error('Google API key is invalid or missing');
    }

    if (error.message.includes('rate limit') || error.message.includes('quota')) {
      throw new Error('Google API rate limit exceeded. Please try again later.');
    }

    if (error.message.includes('PDF')) {
      throw new Error(`PDF processing failed: ${error.message}`);
    }

    // Generic error
    throw new Error(`Document analysis failed: ${error.message}`);
  }
}

/**
 * Generates demo analysis results when OpenAI quota is exceeded
 * 
 * @param {string} extractedText - Text extracted from PDF
 * @returns {Object} Demo analysis results
 */
function generateDemoAnalysis(extractedText) {
  const wordCount = extractedText.split(/\s+/).length;
  const hasCode = /\b(function|class|import|export|const|let|var)\b/i.test(extractedText);
  const hasTechnical = /\b(API|database|server|frontend|backend|React|Node|Python|Java)\b/i.test(extractedText);
  
  return {
    summary: `This document contains approximately ${wordCount} words and appears to be a ${hasTechnical ? 'technical' : 'business'} document. The analysis shows it covers project requirements and specifications. Note: This is a demo analysis due to OpenAI API quota limits - please add credits to your OpenAI account for full AI-powered analysis.`,
    
    keyRequirements: [
      "Document processing and analysis functionality",
      "User interface for file upload and results display",
      hasTechnical ? "Technical implementation with modern frameworks" : "Business process documentation and workflows",
      "Data extraction and text processing capabilities",
      hasCode ? "Code implementation and development tasks" : "Content analysis and reporting features",
      "Integration with external services and APIs"
    ],
    
    techStack: hasTechnical ? [
      "PDF Processing Libraries",
      "Text Analysis Tools", 
      "Web Development Framework",
      "Database Management System",
      "API Integration Services",
      hasCode ? "Programming Languages (Multiple)" : "Content Management System"
    ] : [
      "Document Management System",
      "Content Analysis Tools",
      "Reporting Framework",
      "Data Processing Pipeline",
      "User Interface Components"
    ],
    
    redFlags: [
      "⚠️ DEMO MODE: OpenAI API quota exceeded - add credits for full analysis",
      wordCount > 10000 ? "Large document size may require processing optimization" : null,
      "API integration dependencies require proper configuration",
      "Consider data security and privacy requirements",
      "Ensure scalability for production deployment"
    ].filter(Boolean)
  };
}

module.exports = {
  analyzeDocument,
};
