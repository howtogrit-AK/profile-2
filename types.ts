
export interface ProcessingState {
  isProcessing: boolean;
  error: string | null;
  progressMessage: string;
}

export interface TransformationResult {
  originalUrl: string;
  generatedUrl: string | null;
}
