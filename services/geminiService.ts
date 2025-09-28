
import { GoogleGenAI, Modality } from '@google/genai';
import type { EnhancementOption } from '../types';
import { ENHANCEMENT_PROMPTS } from '../constants';

// Make sure to configure process.env.API_KEY in your environment
const apiKey = process.env.API_KEY;
if (!apiKey) {
    throw new Error("API_KEY is not defined in environment variables.");
}
const ai = new GoogleGenAI({ apiKey });

export const enhanceImage = async (
    base64ImageData: string,
    mimeType: string,
    enhancement: EnhancementOption
): Promise<string> => {
    const prompt = ENHANCEMENT_PROMPTS[enhancement];
    if (!prompt) {
        throw new Error(`Invalid enhancement option: ${enhancement}`);
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64ImageData,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: prompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        if (response.candidates && response.candidates.length > 0) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData && part.inlineData.mimeType.startsWith('image/')) {
                    const base64ImageBytes = part.inlineData.data;
                    return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
                }
            }
        }
        
        throw new Error("No enhanced image found in the API response.");

    } catch (error) {
        console.error("Gemini API Error:", error);
        // Provide a more user-friendly error message
        if (error instanceof Error && error.message.includes('API key not valid')) {
             throw new Error("The API key is invalid. Please check your configuration.");
        }
        throw new Error("Failed to enhance image. The model may have refused the request.");
    }
};
