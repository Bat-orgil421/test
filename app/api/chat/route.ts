import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export async function POST(req: Request) {
  const { content } = await req.json();

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: content,
  });

  return NextResponse.json({ message: response.text });
}
