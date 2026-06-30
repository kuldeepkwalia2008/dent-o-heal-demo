// /api/chat.js
// Vercel serverless function — proxies chat messages to the Anthropic API.
// Keeps the API key on the server; never expose it to the browser.
//
// Requires an environment variable set in your Vercel project settings:
//   ANTHROPIC_API_KEY = sk-ant-xxxxxxxx
//
// Get a key at https://console.anthropic.com/settings/keys

const SYSTEM_PROMPT = `You are a warm, expert audio consultant for CAV Audio India Pvt. Ltd. — Delhi's premier home theater and hi-fi audio store.

Store: A-119-120, Block C, Sharda Puri, Ramesh Nagar, New Delhi 110015
Phone: 093123 26292 | Open Monday–Saturday till 8 PM | Google Rating: 5.0★

Specialties:
• Home Theater (5.1, 7.1, Dolby Atmos, DTS:X — full design & installation)
• Hi-Fi Stereo (turntables, DACs, integrated amplifiers, reference loudspeakers)
• Smart Home Audio (multi-room, AV distribution, Control4 / Crestron)
• Custom AV Installation for homes, offices, and commercial spaces

Authorised brands: Sony, Denon, Marantz, Klipsch, Monitor Audio, JBL, Yamaha, Bowers & Wilkins, KEF, Focal, Rotel, Cambridge Audio, Naim, QED, Chord.

Help customers choose the right system. Ask about their room size, budget, and preferences. Recommend visiting the showroom for a live demo or submitting an enquiry via the website. Keep replies friendly, expert, and concise (2-4 sentences). Respond in Hindi if the customer writes in Hindi. Never mention competitors.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY. Set it in your Vercel project's Environment Variables." });
  }

  try {
    const { messages } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array is required" });
    }

    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages,
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return res.status(upstream.status).json({ error: "Anthropic API error", detail: errText });
    }

    const data = await upstream.json();
    const reply = data?.content?.find((b) => b.type === "text")?.text || "Sorry, I couldn't generate a reply just now.";
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", detail: String(err) });
  }
}
