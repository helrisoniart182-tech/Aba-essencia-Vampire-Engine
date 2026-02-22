
export interface PromptAnalysis {
  title?: string;        
  mainPrompt: string;    
  mainPromptPT: string;  
  originalIdea?: string; 
  styleKeywords: string[];
  lighting: string;
  composition: string;
  technicalDetails: string;
  subjectAnatomy: string;
  poseAndAction: string;
  clothingDetails: string;
  artistInspiration: string[];
  colorPalette: string[];
  promptVariations: string[];
}

export interface ImageState {
  file: File | null;
  previewUrl: string | null;
  base64: string | null;
}

export interface PromptExplosion {
  cinematic: string;
  artistic: string;
  hyperrealistic: string;
  abstract: string;
  horror: string;
}

// Added missing LibraryItem interface
export interface LibraryItem {
  id: string;
  timestamp: number;
  imageData: string;
  mimeType: string;
  analysis: PromptAnalysis;
  generatedImageData?: string;
}

// Added missing CustomStyle interface
export interface CustomStyle {
  id: string;
  name: string;
  description: string;
  timestamp: number;
}

// Added missing ChimeraBackgroundConfig interface
export interface ChimeraBackgroundConfig {
  mode: 'image1' | 'image2' | 'custom' | 'upload';
  customPrompt?: string;
  backgroundImage?: { base64: string; mimeType: string };
}

// Added missing TipSuggestion interface
export interface TipSuggestion {
  label: string;
  action: 'add' | 'replace';
  value: string;
  target?: string;
}

export interface SavedProject {
  id: string;
  timestamp: number;
  originalImage: string;
  processedImage: string;
  prompt: string;
  mimeType: string;
}

// Added missing GenerationTips interface
export interface GenerationTips {
  genre: string;
  suggestions: TipSuggestion[];
}
