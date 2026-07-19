export type Provider = 'openai' | 'azure' | 'gemini-api';

export interface AppSettings {
  provider: Provider;
  openaiBaseUrl: string;
  openaiModel: string;
  azureEndpoint: string;
  azureAuthMode: 'api-key' | 'aad-token';
  geminiApiEndpoint: string;
  geminiApiModel: string;
  geminiAspectRatio: string;
  geminiImageSize: string;
  size: string;
  quality: 'low' | 'medium' | 'high' | 'auto';
  count: number;
  format: 'png' | 'jpeg' | 'webp';
  background: 'auto' | 'opaque' | 'transparent';
  compression: number;
  moderation: 'auto' | 'low';
  limitReferenceImageLongSide: boolean;
  selectedStyles: string[];
}

export interface Secrets {
  openaiApiKey: string;
  azureApiKey: string;
  geminiApiKey: string;
}

export interface GeneratedImageHistoryEntry {
  id: string;
  createdAt: number;
  provider: Provider;
  prompt: string;
  model?: string;
  mimeType: string;
  fileName: string;
  width?: number;
  height?: number;
  sizeBytes: number;
  blob: Blob;
}

export interface ReferenceImage {
  id: string;
  file: File;
  hash: string;
  objectUrl: string;
  mimeType: string;
  sizeBytes: number;
}

export interface ImageResult {
  blob: Blob;
  mimeType: string;
}

export interface GenerateRequest {
  settings: AppSettings;
  secrets: Secrets;
  prompt: string;
  referenceImages: ReferenceImage[];
  signal?: AbortSignal;
}
