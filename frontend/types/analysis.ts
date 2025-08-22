/**
 * Analysis result structure returned by the backend API
 */
export interface AnalysisResult {
  /** Brief summary of the project/document */
  summary: string;
  /** List of key requirements extracted from the document */
  keyRequirements: string[];
  /** Technology stack identified in the document */
  techStack: string[];
  /** Potential risks or red flags identified */
  redFlags: string[];
}

/**
 * Upload state for tracking file upload progress
 */
export interface UploadState {
  /** Current upload/analysis status */
  status: 'idle' | 'uploading' | 'analyzing' | 'completed' | 'error';
  /** Progress percentage (0-100) */
  progress: number;
  /** Error message if status is 'error' */
  error?: string;
}
