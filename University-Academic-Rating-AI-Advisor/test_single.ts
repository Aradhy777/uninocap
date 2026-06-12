import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const systemInstruction = `Analyze the user message to classify its intent and relevance.

Our database only contains information about these three specific universities:
1. Apex Technology Institute (ApexTech)
2. Horizon State University (HSU)
3. Beacon Liberal Arts College

Determine:
1. "intent":
   - "conversational": for greetings (e.g. "hi", "hello", "hey", "good morning", "good afternoon", "good evening"), introductions ("who are you"), thanks/acknowledgements ("thanks", "thank you"), general small talk, or asking what Uninocap/you can do ("what can you do").
   - "academic": for queries containing academic intent (e.g. asking about universities, placements, careers, tuition, faculty, comparisons, specific courses/departments).

2. "relevance":
   - "high": if intent is "academic" AND the query is general or refers to the universities/programs in our database (Apex, Horizon, Beacon).
   - "low": if intent is "academic" but the query specifically asks about other universities/programs NOT in our database (e.g., VIT, SRM, XYZ, ABC, Stanford, MIT, etc.), or topics we have no information about. If intent is "conversational", relevance is "low".

Respond with a JSON object of this structure:
{
  "intent": "conversational" | "academic",
  "relevance": "high" | "low"
}`;

function fallbackClassify(userQuery: string) {
  const query = userQuery.trim().toLowerCase();
  
  const conversationalPhrases = [
    "hi", "hello", "hey", "good morning", "good afternoon", "good evening", 
    "thanks", "thank you", "who are you", "what can you do", "introduce yourself",
    "hey there"
  ];
  
  const isConversational = conversationalPhrases.some(phrase => {
    if (query === phrase) return true;
    if (query.startsWith(phrase + " ")) return true;
    if (query.startsWith(phrase + "!") || query.startsWith(phrase + ",") || query.startsWith(phrase + ".")) return true;
    return false;
  }) || query.includes("who are you") || query.includes("what can you do");

  if (isConversational) {
    return { intent: "conversational", relevance: "low" };
  }

  const queryWords = query.split(/[^a-z0-9]+/);
  
  const knownEntities = ["apex", "horizon", "beacon", "apextech", "hsu"];
  const otherEntities = ["vit", "srm", "xyz", "abc", "stanford", "mit", "harvard", "oxford", "cambridge"];

  const mentionsOther = queryWords.some(word => otherEntities.includes(word));
  const mentionsKnown = queryWords.some(word => knownEntities.includes(word));

  if (mentionsOther && !mentionsKnown) {
    return { intent: "academic", relevance: "low" };
  }

  return { intent: "academic", relevance: "high" };
}

async function run() {
  const query = "Compare ApexTech vs Horizon State (HSU) Computer Science programs.";
  console.log("Fallback result:", fallbackClassify(query));
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    });
    console.log("Gemini result:", response.text?.trim());
  } catch (e: any) {
    console.error("Gemini failed:", e.message || e);
  }
}

run();
