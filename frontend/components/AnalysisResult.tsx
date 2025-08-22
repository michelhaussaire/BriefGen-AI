'use client';

import React from 'react';
import { 
  FileText, 
  CheckCircle, 
  Code, 
  AlertTriangle, 
  Download,
  Copy
} from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AnalysisResult as AnalysisResultType } from '@/types/analysis';

interface AnalysisResultProps {
  /** Analysis results from the backend */
  result: AnalysisResultType;
  /** Optional callback when user wants to analyze another document */
  onAnalyzeAnother?: () => void;
}

/**
 * AnalysisResult Component
 * 
 * Displays the structured analysis results from the AI processing.
 * Organizes information into clear sections with appropriate icons and styling.
 */
export function AnalysisResult({ result, onAnalyzeAnother }: AnalysisResultProps) {
  
  /**
   * Copies analysis results to clipboard as formatted text
   */
  const handleCopyResults = async () => {
    const formattedText = `
# Document Analysis Results

## Summary
${result.summary}

## Key Requirements
${result.keyRequirements.map(req => `• ${req}`).join('\n')}

## Technology Stack
${result.techStack.map(tech => `• ${tech}`).join('\n')}

## Potential Red Flags
${result.redFlags.map(flag => `• ${flag}`).join('\n')}
    `.trim();

    try {
      await navigator.clipboard.writeText(formattedText);
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  /**
   * Exports results as a downloadable text file
   */
  const handleExportResults = () => {
    const formattedText = `
Document Analysis Results
Generated on: ${new Date().toLocaleString()}

SUMMARY
${result.summary}

KEY REQUIREMENTS
${result.keyRequirements.map((req, index) => `${index + 1}. ${req}`).join('\n')}

TECHNOLOGY STACK
${result.techStack.map((tech, index) => `${index + 1}. ${tech}`).join('\n')}

POTENTIAL RED FLAGS
${result.redFlags.map((flag, index) => `${index + 1}. ${flag}`).join('\n')}
    `.trim();

    const blob = new Blob([formattedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis-results-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header with Actions */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Analysis Complete</h2>
          <p className="text-muted-foreground">
            Here's what we found in your document
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyResults}
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportResults}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <span>Project Summary</span>
          </CardTitle>
          <CardDescription>
            High-level overview of the document content
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{result.summary}</p>
        </CardContent>
      </Card>

      {/* Key Requirements Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span>Key Requirements</span>
          </CardTitle>
          <CardDescription>
            Essential requirements identified in the document
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {result.keyRequirements.map((requirement, index) => (
              <li key={index} className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-semibold mt-0.5">
                  {index + 1}
                </div>
                <span className="text-sm leading-relaxed">{requirement}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Technology Stack Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Code className="h-5 w-5 text-purple-600" />
            <span>Technology Stack</span>
          </CardTitle>
          <CardDescription>
            Technologies and tools mentioned in the document
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {result.techStack.map((tech, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium"
              >
                {tech}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Red Flags Section */}
      {result.redFlags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span>Potential Red Flags</span>
            </CardTitle>
            <CardDescription>
              Potential risks or concerns identified in the document
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.redFlags.map((flag, index) => (
                <li key={index} className="flex items-start space-x-3">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm leading-relaxed">{flag}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Action Button */}
      {onAnalyzeAnother && (
        <div className="flex justify-center pt-4">
          <Button onClick={onAnalyzeAnother} variant="outline">
            Analyze Another Document
          </Button>
        </div>
      )}
    </div>
  );
}
