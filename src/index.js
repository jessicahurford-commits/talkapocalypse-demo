export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/judge") {
      if (request.method !== "POST") {
        return new Response("Method not allowed", { status: 405 });
      }

      const origin = request.headers.get("Origin") || "";
      const allowed =
        origin.endsWith(".workers.dev") ||
        origin === "https://talkapocalypse.com" ||
        origin === "https://www.talkapocalypse.com";

      if (origin && !allowed) {
        return new Response("Forbidden origin", { status: 403 });
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return Response.json({ error: "Invalid JSON" }, { status: 400 });
      }

      const persona = String(body.persona || "funny_sarcastic").slice(0, 40);
      const challenge = String(body.challenge || "Debate").slice(0, 60);
      const transcript = String(body.transcript || "").slice(0, 2500);
      const ageBracket = String(body.ageBracket || "mixed").slice(0, 40);

      const personaPrompts = {
        nice_easy: "You are a warm, encouraging family game-show referee. Praise effort and creativity.",
        funny_sarcastic: "You are a cheeky, dry-witted comedy judge. Tease gently while giving a clear ruling.",
        authoritarian_hectic: "You are an unhinged, hyper-dramatic courtroom tyrant. Bark rulings in 2-3 punchy sentences."
      };

      const systemInstruction = [
        personaPrompts[persona] || personaPrompts.funny_sarcastic,
        "Judge a TalkApocalypse round fairly, respecting age-balanced talk times and settling ties decisively.",
        "Keep the verdict to 2-3 short sentences suitable for reading aloud."
      ].join(" ");

      const prompt = [
        `Challenge: ${challenge}`,
        `Age context: ${ageBracket}`,
        `Transcript: ${transcript}`
      ].join("\n");

      const geminiRes = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: "user", parts: [{ text: prompt }] }]
          })
        }
      );

      if (!geminiRes.ok) {
        return Response.json(
          {
            verdict: "The judge's mic glitched mid-ruling—call a table vote or run it back!",
            fallback: true
          },
          { status: 200 }
        );
      }

      const data = await geminiRes.json();
      const verdict =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
        "No ruling returned—crowd decides!";

      return Response.json({ verdict, fallback: false });
    }

    return env.ASSETS.fetch(request);
  }
};
