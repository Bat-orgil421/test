import { NextResponse } from "next/server";
import { InferenceClient } from "@huggingface/inference";

const HF_TOKEN = process.env.HF_TOKEN;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!HF_TOKEN) {
      return NextResponse.json(
        { error: "API Key not found" },
        { status: 500 }
      );
    }

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const client = new InferenceClient(HF_TOKEN);

    const imageBlob = await client.textToImage({
      provider: "auto",
      model: "black-forest-labs/FLUX.1-dev",
      inputs: prompt,
      parameters: { num_inference_steps: 5 },
    });

    let base64: string;
    if (typeof imageBlob === 'string') {
      base64 = imageBlob;
    } else {
      const arrayBuffer = await (imageBlob as Blob).arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      base64 = buffer.toString("base64");
    }

    return NextResponse.json({ image: `data:image/png;base64,${base64}` });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to generate image" },
      { status: 500 }
    );
  }
}
