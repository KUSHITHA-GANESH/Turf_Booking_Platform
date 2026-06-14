import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const modelsToTest = [
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash'
];

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  console.log("Testing model calls...");
  
  for (const m of modelsToTest) {
    try {
      const response = await ai.models.generateContent({
        model: m,
        contents: "Hello"
      });
      console.log(`✅ Success for model: ${m}`);
    } catch (err) {
      console.log(`❌ Failed for model: ${m}. Error: ${err.message}`);
    }
  }
}

test();
