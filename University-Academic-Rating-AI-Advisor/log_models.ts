import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "",
});

async function run() {
  try {
    const models = await ai.models.list();
    console.log("models response:", JSON.stringify(models, null, 2));
  } catch (e: any) {
    console.error("FAILED:", e.message || e);
  }
}

run();
