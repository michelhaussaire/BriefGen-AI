'use client';

import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FileUploaderProps {
  /** Callback when file is selected and ready for upload */
  onFileSelect: (file: File) => void;
  /** Whether the uploader is currently disabled */
  disabled?: boolean;
  /** Current upload status for UI feedback */
  uploadStatus?: 'idle' | 'uploading' | 'analyzing' | 'completed' | 'error';
}

/**
 * FileUploader Component
 * 
 * Handles PDF file selection with drag-and-drop support and validation.
 * Provides visual feedback for different upload states.
 */
export function FileUploader({ onFileSelect, disabled = false, uploadStatus = 'idle' }: FileUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string>('');

  /**
   * Validates if the selected file is a valid PDF
   */
  const validateFile = useCallback((file: File): boolean => {
    // Check file type
    if (file.type !== 'application/pdf') {
      setError('Please select a PDF file only.');
      return false;
    }

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      setError('File size must be less than 10MB.');
      return false;
    }

    setError('');
    return true;
  }, []);

  /**
   * Handles file selection from input or drag-and-drop
   */
  const handleFileChange = useCallback((file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
    }
  }, [validateFile]);

  /**
   * Handles file input change event
   */
  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileChange(file);
    }
  };

  /**
   * Handles drag events
   */
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  /**
   * Handles file drop event
   */
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileChange(file);
    }
  };

  /**
   * Handles analyze button click
   */
  const handleAnalyze = () => {
    if (selectedFile) {
      onFileSelect(selectedFile);
    }
  };

  const isAnalyzing = uploadStatus === 'uploading' || uploadStatus === 'analyzing';

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Drag and Drop Area */}
          <div
            className={cn(
              "relative border-2 border-dashed rounded-lg p-8 text-center transition-colors",
              dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25",
              disabled && "opacity-50 cursor-not-allowed"
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center space-y-4">
              <div className={cn(
                "p-4 rounded-full",
                selectedFile ? "bg-green-100 text-green-600" : "bg-muted text-muted-foreground"
              )}>
                {selectedFile ? <FileText className="h-8 w-8" /> : <Upload className="h-8 w-8" />}
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">
                  {selectedFile ? selectedFile.name : "Upload PDF Document"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {selectedFile 
                    ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze`
                    : "Drag and drop your PDF here, or click to browse"
                  }
                </p>
              </div>

              {/* Hidden file input */}
              <Input
                type="file"
                accept=".pdf,application/pdf"
                onChange={onInputChange}
                disabled={disabled}
                className="hidden"
                id="file-upload"
              />
              
              {/* Browse button */}
              {!selectedFile && (
                <Button
                  variant="outline"
                  onClick={() => document.getElementById('file-upload')?.click()}
                  disabled={disabled}
                >
                  Browse Files
                </Button>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center space-x-2 text-destructive text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Buttons */}
          {selectedFile && (
            <div className="flex space-x-3">
              <Button
                onClick={handleAnalyze}
                disabled={disabled || isAnalyzing}
                className="flex-1"
              >
                {isAnalyzing ? 'Analyzing...' : 'Analyze Document'}
              </Button>
              
              <Button
                variant="outline"
                onClick={() => setSelectedFile(null)}
                disabled={isAnalyzing}
              >
                Clear
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
