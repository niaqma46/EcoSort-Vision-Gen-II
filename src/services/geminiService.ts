import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface DetectionResult {
  itemId: string;
  itemName: string;
  confidence: number;
  reasoning: string;
}

export async function detectRecyclableItem(base64Image: string): Promise<DetectionResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze this image of a potential recyclable item. 
    Identify if it is a "Plastic Bottle", "Aluminium Can", "Paper", "Cardboard", or "Glass Bottle".
    
    Return the result in JSON format with the following fields:
    - itemId: a slugified version of the name (e.g., "plastic-bottle")
    - itemName: the display name
    - confidence: a number from 0 to 1
    - reasoning: a brief explanation of why you classified it as such
    
    If it is NOT a recyclable item or if it's uncertain, set confidence low.
  `;

  const imagePart = {
    inlineData: {
      mimeType: "image/jpeg",
      data: base64Image.split(',')[1] || base64Image,
    },
  };

  const response = await ai.models.generateContent({
    model,
    contents: { parts: [imagePart, { text: prompt }] },
    config: {
      responseMimeType: "application/json",
    }
  });

  try {
    const result = JSON.parse(response.text || '{}');
    return result as DetectionResult;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Detection failed");
  }
}
