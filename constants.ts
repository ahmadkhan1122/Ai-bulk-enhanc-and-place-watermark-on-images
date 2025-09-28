import type { EnhancementOption } from './types';

export const MAX_IMAGES = 12;

export const ENHANCEMENT_OPTIONS: EnhancementOption[] = ['HD', 'HDR', '4K', '8K', 'Ultra HDR', 'Upscale As Is'];

export const ENHANCEMENT_PROMPTS: Record<EnhancementOption, string> = {
    'HD': "Upscale this image to high definition (1080p). Sharpen the details and improve overall clarity and color balance.",
    'HDR': "Apply a High Dynamic Range (HDR) effect to this image. Enhance the contrast, bring out details in both shadows and highlights, and make the colors more vibrant and lifelike.",
    '4K': "Upscale this image to 4K ultra-high resolution. Repair pixelation, restore fine textures, and enhance missing details while keeping the result sharp, clean, and naturally realistic.",
    '8K': "Upscale this image to 8K ultra-high resolution. Perform an extreme upscale, repair pixelation, restore fine textures, enhance missing details, and generate photorealistic intricate details, while keeping the result sharp, clean, and naturally realistic.",
    'Ultra HDR': "Combine an 8K upscale with an advanced High Dynamic Range (HDR) enhancement. Generate hyper-realistic details and textures, while dramatically expanding the dynamic range to create intense highlights, deep shadows, and incredibly vivid, punchy colors.",
    'Upscale As Is': "Upscale this image, improving resolution while preserving the original composition, colors, and details as faithfully as possible without adding new elements or drastically altering the style."
};