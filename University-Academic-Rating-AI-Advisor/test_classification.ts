import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
console.log("Using API Key:", apiKey);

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

async function testQuery(userQuery: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userQuery,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    });
    console.log(`Query: "${userQuery}"`);
    console.log(`Gemini response:`, response.text?.trim());
  } catch (e: any) {
    console.error(`Error for "${userQuery}":`, e.message || e);
  }
}

async function run() {
  await testQuery("Compare ApexTech vs Horizon State (HSU) Computer Science programs.");
  await testQuery("hi");
  await testQuery("Compare VIT and SRM");
  await testQuery("Tell me about Amity Noida");
  await testQuery("ROI of Amity Noida");
  await testQuery("Placements at VIT");
  await testQuery("Best universities for CSE");
  await testQuery("Faculty at XYZ University");
  await testQuery("Hostel review of ABC University");
  await testQuery("Compare Computer Science programs");
  await testQuery("Which college is better?");
  await testQuery("Who are you?");
}

run();
