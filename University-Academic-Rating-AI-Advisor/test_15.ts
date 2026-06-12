import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "",
});

async function run() {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: "Hi, say hello!",
    });
    console.log("RESULT for gemini-1.5-flash:", response.text?.trim());
  } catch (e: any) {
    console.error("FAILED for gemini-1.5-flash:", e.message || e);
  }
}

run();
