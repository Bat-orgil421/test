// app/api/generate-image/route.ts
// @huggingface/inference library-г ашигласан зөв Backend код

import { NextResponse } from "next/server";
// Номын сангаа импорт хийнэ
import { InferenceClient } from "@huggingface/inference";

// HF_TOKEN-ийг шууд process.env-ээс уншина
const HF_TOKEN = process.env.HF_API_KEY; // .env дээр HF_API_KEY ашиглаж байгаа тул.

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!HF_TOKEN) {
      return NextResponse.json(
        {
          error: "API Key олдсонгүй. .env файлаа HF_API_KEY нэрээр шалгана уу.",
        },
        { status: 500 }
      );
    }

    // Token-оо ашиглан client-ээ үүсгэнэ
    const client = new InferenceClient(HF_TOKEN);

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Зургийн тайлбар (prompt) дутуу байна." },
        { status: 400 }
      );
    }

    // 1. Зураг үүсгэх: client.textToImage-ийг зөв дуудна.
    const imageBlob = await client.textToImage({
      // Энэ модел нь төлбөртэй (Pro/Enterprise) байж болзошгүйг анхаарна уу.
      model: "black-forest-labs/FLUX.1-dev",
      inputs: prompt,
      parameters: {
        // Таны өгсөн параметрүүд
        num_inference_steps: 5,
        negative_prompt: "blurry, bad quality, distorted, bad anatomy",
      },
      // provider: "nebius" - Энэ нь ихэвчлэн шаардлагагүй тул түр авч хаяв.
    });

    // 2. Check if response is string (error), otherwise assume Blob
    if (typeof imageBlob === 'string') {
      throw new Error(imageBlob);
    }

    const blob = imageBlob as Blob;

    // 3. Blob-ийг ArrayBuffer болгож хувиргах
    const arrayBuffer = await blob.arrayBuffer();

    // 3. ArrayBuffer-ийг Client тал руу буцаах
    return new NextResponse(arrayBuffer, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error: any) {
    console.error("Зураг үүсгэх процесс алдаатай:", error);

    // Hugging Face-ээс ирсэн алдааг Client тал руу буцаана
    const errorMessage = error.message || "Үл мэдэгдэх серверийн алдаа.";
    const status = error.status || 500;

    return NextResponse.json(
      { error: `API Алдаа: ${errorMessage.substring(0, 150)}` },
      { status: status }
    );
  }
}
