import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const tools = [
  {
    functionDeclarations: [
      {
        name: "check_availability",
        description: "Check availability",
        parameters: {
          type: "OBJECT",
          properties: {
            date: { type: "STRING" }
          },
          required: ["date"]
        }
      }
    ]
  }
];

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.5-flash',
      contents: "check slot availability for tomorrow",
      config: {
        tools: tools
      }
    });
    for await (const chunk of responseStream) {
      console.log("Chunk keys:", Object.keys(chunk));
      if (chunk.functionCalls) {
        console.log("functionCalls:", JSON.stringify(chunk.functionCalls, null, 2));
      }
      if (chunk.candidates && chunk.candidates[0] && chunk.candidates[0].content) {
        console.log("parts:", JSON.stringify(chunk.candidates[0].content.parts, null, 2));
      }
    }
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
