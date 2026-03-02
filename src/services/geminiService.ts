import { GoogleGenAI } from "@google/genai";

export async function generateOrEditImage(prompt: string, base64Image?: string, mimeType?: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const model = "gemini-2.5-flash-image";

  const parts: any[] = [{ text: prompt }];

  if (base64Image && mimeType) {
    parts.unshift({
      inlineData: {
        data: base64Image.split(',')[1] || base64Image,
        mimeType: mimeType,
      },
    });
  }

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  return null;
}
