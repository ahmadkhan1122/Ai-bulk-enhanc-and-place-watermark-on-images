export type EnhancementOption = 'HD' | 'HDR' | '4K' | '8K' | 'Ultra HDR' | 'Upscale As Is';

export type ImageStatus = 'pending' | 'processing' | 'completed' | 'error';

export interface ImageFile {
  id: string;
  file: File;
  originalSrc: string;
  enhancedSrc: string | null;
  status: ImageStatus;
  selectedEnhancement: EnhancementOption;
  error?: string;
  progress?: number;
}