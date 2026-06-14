import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  try {
    const response = await ai.models.list();
    console.log("Available Models via async iterator:");
    for await (const model of response) {
      console.log(`- ${model.name}`);
    }
  } catch (err) {
    console.error("Error listing models:", err.message);
  }
}

test();
