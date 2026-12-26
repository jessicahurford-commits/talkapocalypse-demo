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

      // Normalize persona keys from frontend (sarcastic / authoritarian / easy)
      const rawPersona = String(body.persona || "sarcastic").toLowerCase();
      const personaMap = {
        easy: "nice_easy",
        nice_easy: "nice_easy",
        sarcastic: "funny_sarcastic",
        funny_sarcastic: "funny_sarcastic",
        authoritarian: "authoritarian_hectic",
        authoritarian_hectic: "authoritarian_hectic"
      };
      const personaKey = personaMap[rawPersona] || "funny_sarcastic";

      const mode = String(body.mode || "debate").toLowerCase();
      const challenge = String(body.prompt || body.challenge || "Debate").slice(0, 300);

      // Build transcript from either debate object, argument, or legacy transcript field
      let transcript = "";
      let ageBracket = String(body.ageBracket || "mixed");

      if (mode === "debate" && body.debate) {
        const ft = body.debate.forTeam || {};
        const at = body.debate.againstTeam || {};
        ageBracket = `FOR: ${ft.round1Seconds || 60}s, AGAINST: ${at.round1Seconds || 60}s (Round 2: 15s)`;
        transcript = [
          `TEAM FOR - Round 1: ${ft.round1 || "(no answer)"}`,
          `TEAM FOR - Round 2 Rebuttal: ${ft.round2 || "(no answer)"}`,
          `TEAM AGAINST - Round 1: ${at.round1 || "(no answer)"}`,
          `TEAM AGAINST - Round 2 Rebuttal: ${at.round2 || "(no answer)"}`
        ].join("\n");
      } else {
        transcript = String(body.argument || body.transcript || "").slice(0, 3000);
        if (body.interviewSeconds) {
          ageBracket = `${body.interviewSeconds}s interview`;
        }
      }

      const personaPrompts = {
        nice_easy:
          "You are a warm, encouraging family game-show referee. Praise effort and creativity.",
        funny_sarcastic:
          "You are a cheeky, dry-witted comedy judge with 90s Max Headroom energy. Tease gently while giving a clear ruling.",
        authoritarian_hectic:
          "You are a chaotic, bumbling, hyper-dramatic courtroom judge. Bark rulings in 2-3 punchy sentences."
      };

      const systemInstruction = [
        personaPrompts[personaKey],
        "Judge a TalkApocalypse round fairly, respecting age-balanced talk times and settling ties decisively.",
        "Keep the verdict to 2-3 short sentences suitable for reading aloud.",
        mode === "debate"
          ? 'Respond ONLY with valid JSON: {"winner":"Team FOR" or "Team AGAINST","forScore":1-10,"againstScore":1-10,"verdict":"your 2-3 sentence ruling"}'
          : 'Respond ONLY with valid JSON: {"score":1-10,"verdict":"your 2-3 sentence ruling"}'
      ].join(" ");

      const userPrompt = [
        `Mode: ${mode}`,
        `Challenge: ${challenge}`,
        `Time/Age context: ${ageBracket}`,
        `Entries:\n${transcript || "(empty)"}`
      ].join("\n\n");

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      try {
        const geminiRes = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          {
            method: "POST",
            signal: controller.signal,
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: [{ role: "user", parts: [{ text: userPrompt }] }],
              generationConfig
