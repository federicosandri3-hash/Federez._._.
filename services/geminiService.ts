
import { GoogleGenAI, Type } from "@google/genai";
import { MovieInfo } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const movieSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Official title of the movie" },
    year: { type: Type.STRING, description: "Release year" },
    director: { type: Type.STRING, description: "Director of the movie" },
    genre: { type: Type.STRING, description: "Main genre" },
    summary: { type: Type.STRING, description: "A concise summary of the overall plot" },
    actors: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of 3 main actors"
    },
    confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" },
    sceneTitle: { type: Type.STRING, description: "A descriptive title for the specific scene identified" },
    sceneSummary: { type: Type.STRING, description: "Details about what happens in this scene" },
    sceneMoment: { type: Type.STRING, description: "Approximate point in the movie (e.g., 'Apertura', 'Climax', 'Minuto 45')" }
  },
  required: ["title", "year", "director", "genre", "summary", "actors", "confidence", "sceneTitle", "sceneSummary"],
  propertyOrdering: ["title", "year", "director", "genre", "summary", "actors", "confidence", "sceneTitle", "sceneSummary", "sceneMoment"]
};

export const recognizeMovie = async (base64Image?: string, textDescription?: string): Promise<MovieInfo> => {
  const parts: any[] = [];
  
  if (base64Image) {
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image
      }
    });
  }

  const prompt = textDescription 
    ? `Identifica il film e la scena specifica descritta: "${textDescription}". Rispondi in italiano. Fornisci dettagli accurati sulla scena.`
    : "Identifica il film e la scena specifica mostrata in questa immagine. Rispondi in italiano. Cerca di essere molto preciso sull'identificazione del momento esatto del film.";

  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: movieSchema,
      temperature: 0.1,
    }
  });

  const rawJson = response.text;
  if (!rawJson) throw new Error("Risposta vuota dall'AI");
  
  const data = JSON.parse(rawJson);

  return {
    ...data,
    id: crypto.randomUUID(),
    timestamp: Date.now()
  };
};
