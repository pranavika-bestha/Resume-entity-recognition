
import { GoogleGenAI, Type } from "@google/genai";
import { ExtractionResult } from "../types";

const API_KEY = process.env.API_KEY || "";

const SKILLS_WHITELIST = [
  "Python", "Machine Learning", "NLP", "Flask", "SQL", "Java", "Data Analysis", "Cloud Computing"
];

export const parseResumeNER = async (resumeText: string): Promise<ExtractionResult> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is configured.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const entitySchema = {
    type: Type.OBJECT,
    properties: {
      value: { type: Type.STRING },
      confidence: { type: Type.NUMBER, description: "A confidence score between 0 and 1." }
    },
    required: ["value", "confidence"]
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are a resume information extraction system using Named Entity Recognition (NER).

TASKS:
1. Extract the following entities using NER: person, organizations, locations, dates.
2. Extract contact information if present: email, phone.
3. Extract skills ONLY from the predefined list below:
   ${SKILLS_WHITELIST.join(", ")}

RULES:
- Remove duplicate values
- Keep original capitalization
- Do NOT add explanations or extra text
- Return ONLY valid JSON
- Provide a confidence score between 0 and 1 for each extracted item

Resume Text:
"""
${resumeText}
"""`,
    config: {
      systemInstruction: "You are a specialized NER system for resumes. Strictly follow the provided list for skills extraction. Return valid JSON only. Do not invent skills outside the allowed list. Ensure all extracted items include a 'value' and a 'confidence' score.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          person: { type: Type.ARRAY, items: entitySchema },
          organizations: { type: Type.ARRAY, items: entitySchema },
          locations: { type: Type.ARRAY, items: entitySchema },
          dates: { type: Type.ARRAY, items: entitySchema },
          email: { type: Type.ARRAY, items: entitySchema },
          phone: { type: Type.ARRAY, items: entitySchema },
          skills: { type: Type.ARRAY, items: entitySchema }
        },
        required: ["person", "organizations", "locations", "dates", "email", "phone", "skills"]
      }
    }
  });

  const jsonStr = response.text.trim();
  try {
    return JSON.parse(jsonStr) as ExtractionResult;
  } catch (err) {
    console.error("Failed to parse Gemini JSON response", err, jsonStr);
    throw new Error("Invalid response format from AI");
  }
};
