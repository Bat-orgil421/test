"use client"

import { useState } from "react";

export default function Home() {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState("Astronaut riding a horse");

  const generateImage = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/chat/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (data.image) setImgUrl(data.image);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <input
        type="text"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        style={{ width: "300px", padding: "5px", marginRight: "10px" }}
      />
      <button onClick={generateImage} disabled={loading}>
        {loading ? "Generating..." : "Generate Image"}
      </button>
      {imgUrl && (
        <div style={{ marginTop: "20px" }}>
          <img src={imgUrl} alt="Generated" style={{ maxWidth: "80%" }} />
        </div>
      )}
    </div>
  );
}
