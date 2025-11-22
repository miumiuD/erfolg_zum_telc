import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard, CardStatus } from "../types";

// Utility to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

// Modified return type to include metadata about the theme
export interface GeneratedThemeContent {
  emoji: string;
  cards: Flashcard[];
}

export const generateFlashcards = async (topic: string): Promise<GeneratedThemeContent> => {
  if (!process.env.API_KEY) {
    console.error("API Key missing");
    return { emoji: '✨', cards: [] };
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate content for a German learning flashcard deck about: "${topic}".
      1. Provide a single Emoji that best represents this topic.
      2. Generate 5 vocabulary flashcards.
      The output must be a JSON object.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            emoji: { type: Type.STRING, description: "A single emoji representing the topic" },
            cards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  germanWord: { type: Type.STRING, description: "The German word or phrase" },
                  context: { type: Type.STRING, description: "Context, gender, or usage hint (front desc)" },
                  englishMeaning: { type: Type.STRING, description: "Chinese translation" },
                  explanation: { type: Type.STRING, description: "Brief grammar note or nuance in Chinese (back desc)" },
                },
                required: ["germanWord", "englishMeaning", "context", "explanation"],
              },
            }
          },
          required: ["emoji", "cards"]
        },
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      const cards = data.cards.map((item: any) => ({
        id: generateId(),
        front: item.germanWord,
        frontDesc: item.context,
        back: item.englishMeaning,
        backDesc: item.explanation,
        status: CardStatus.New,
        isStarred: false,
      }));

      return {
        emoji: data.emoji || '✨',
        cards: cards
      };
    }
    return { emoji: '✨', cards: [] };
  } catch (error) {
    console.error("Error generating flashcards:", error);
    throw error;
  }
};