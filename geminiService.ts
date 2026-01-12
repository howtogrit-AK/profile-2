
import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = 'gemini-2.5-flash-image';

export const transformToStartupPersona = async (base64Image: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Clean base64 string (remove data:image/png;base64, prefix)
  const base64Data = base64Image.split(',')[1] || base64Image;
  const mimeType = base64Image.split(';')[0].split(':')[1] || 'image/png';

  const prompt = `
    Keep the person's face and identity EXACTLY the same. 
    Change the background to a 'Sophisticated and trendy IT startup office' with modern glass walls, plants, and warm lighting.
    Change the person's outfit to 'Clean business casual' (e.g., a high-quality knit sweater, a sharp blazer, or a premium polo).
    Ensure the lighting and composition look professional and realistic, as if taken for a high-end corporate profile.
    Maintain high fidelity of the original facial features.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("No response from AI model.");
    }

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("AI did not return an image part.");
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to process image with AI.");
  }
};
