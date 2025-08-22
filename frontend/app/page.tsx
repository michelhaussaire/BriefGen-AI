'use client';

import React, { useState, useCallback } from 'react';
import { Brain, Sparkles } from 'lucide-react';
import { FileUploader } from '@/components/FileUploader';
import { AnalysisResult } from '@/components/AnalysisResult';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { AnalysisResult as AnalysisResultType, UploadState } from '@/types/analysis';

/**
 * Main Dashboard Page Component
 * 
 * Orchestrates the entire user flow from file upload to results display.
 * Manages application state and API communication with the backend.
 */
export default function HomePage() {
  // Application state
  const [uploadState, setUploadState] = useState<UploadState>({
    status: 'idle',
    progress: 0,
  });
  const [analysisResult, setAnalysisResult] = useState<AnalysisResultType | null>(null);

  /**
   * Simulates progress updates during analysis
   */
  const simulateProgress = useCallback(() => {
    setUploadState(prev => ({ ...prev, progress: 10 }));
    
    const progressInterval = setInterval(() => {
      setUploadState(prev => {
        if (prev.progress >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return { ...prev, progress: prev.progress + 10 };
      });
    }, 500);

    return progressInterval;
  }, []);

  /**
   * Handles file upload and analysis
   */
  const handleFileAnalysis = useCallback(async (file: File) => {
    try {
      // Reset previous results
      setAnalysisResult(null);
      
      // Set uploading state
      setUploadState({
        status: 'uploading',
        progress: 0,
      });

      // Start progress simulation
      const progressInterval = simulateProgress();

      // Prepare form data
      const formData = new FormData();
      formData.append('pdf', file);

      // Update to analyzing state
      setUploadState({
        status: 'analyzing',
        progress: 20,
      });

      // Make API call to backend
      const response = await fetch('http://localhost:8080/api/analyze', {
        method: 'POST',
        body: formData,
      });

      // Clear progress interval
      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result: AnalysisResultType = await response.json();
      
      // Set completed state with results
      setAnalysisResult(result);
      setUploadState({
        status: 'completed',
        progress: 100,
      });

    } catch (error) {
      console.error('Analysis error:', error);
      setUploadState({
        status: 'error',
        progress: 0,
        error: error instanceof Error ? error.message : 'An unexpected error occurred',
      });
    }
  }, [simulateProgress]);

  /**
   * Resets the application to initial state
   */
  const handleAnalyzeAnother = useCallback(() => {
    setAnalysisResult(null);
    setUploadState({
      status: 'idle',
      progress: 0,
    });
  }, []);

  /**
   * Renders the loading state UI
   */
  const renderLoadingState = () => (
    <Card className="w-full max-w-2xl mx-auto">
      <CardContent className="p-8">
        <div className="space-y-6 text-center">
          <div className="flex justify-center">
            <div className="p-4 bg-primary/10 rounded-full">
              <Brain className="h-12 w-12 text-primary animate-pulse" />
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-semibold">
              {uploadState.status === 'uploading' ? 'Uploading Document...' : 'Analyzing Content...'}
            </h3>
            <p className="text-muted-foreground">
              {uploadState.status === 'uploading' 
                ? 'Securely uploading your PDF document'
                : 'Our AI is analyzing your document for key insights'
              }
            </p>
          </div>

          <div className="space-y-2">
            <Progress value={uploadState.progress} className="w-full" />
            <p className="text-sm text-muted-foreground">
              {uploadState.progress}% complete
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  /**
   * Renders the error state UI
   */
  const renderErrorState = () => (
    <Card className="w-full max-w-2xl mx-auto border-destructive">
      <CardContent className="p-8">
        <div className="space-y-4 text-center">
          <div className="text-destructive">
            <h3 className="text-xl font-semibold">Analysis Failed</h3>
            <p className="text-sm mt-2">{uploadState.error}</p>
          </div>
          <button
            onClick={handleAnalyzeAnother}
            className="text-primary hover:underline"
          >
            Try Again
          </button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <header className="text-center space-y-4">
        <div className="flex justify-center items-center space-x-3">
          <div className="p-3 bg-primary/10 rounded-full">
            <Brain className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            BriefGen AI
          </h1>
          <Sparkles className="h-8 w-8 text-purple-500" />
        </div>
        
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Intelligent analysis of project briefs and RFPs. Upload your PDF document 
          and get instant insights on requirements, technology stack, and potential risks.
        </p>
      </header>

      {/* Main Content */}
      <main className="space-y-8">
        {uploadState.status === 'idle' && (
          <FileUploader
            onFileSelect={handleFileAnalysis}
            uploadStatus={uploadState.status}
          />
        )}

        {(uploadState.status === 'uploading' || uploadState.status === 'analyzing') && 
          renderLoadingState()
        }

        {uploadState.status === 'error' && renderErrorState()}

        {uploadState.status === 'completed' && analysisResult && (
          <AnalysisResult
            result={analysisResult}
            onAnalyzeAnother={handleAnalyzeAnother}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="text-center text-sm text-muted-foreground pt-8 border-t">
        <p>
          Powered by advanced AI technology. Your documents are processed securely and not stored.
        </p>
      </footer>
    </div>
  );
}
