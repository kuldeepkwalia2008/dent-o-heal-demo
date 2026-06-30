// /api/leads.js
// Vercel serverless function — stores and retrieves lead enquiries.
//
// PERSISTENCE:
// Serverless functions are stateless, so leads are kept in memory by default
// (fine for testing, but can reset between deployments / cold starts).
//
// For real production use, connect a free Upstash Redis database (takes ~2 min):
//   1. Create a database at https://console.upstash.com
//   2. Copy the REST URL + REST TOKEN
//   3. In Vercel → Project → Settings → Environment Variables, add:
//        UPSTASH_REDIS_REST_URL
//        UPSTASH_REDIS_REST_TOKEN
// Once those are set, this function automatically uses Upstash for durable storage.
// No extra npm install needed — it talks to Upstash directly over REST.

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const REDIS_KEY = "cav_audio_leads";

// In-memory fallback (resets on cold start / redeploy — only used if Upstash isn't configured)
global.__cavLeadsMemory = global.__cavLeadsMemory || [];

async function redisGet() {
  const res = await fetch(`${REDIS_URL}/get/${REDIS_KEY}`, {
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
  });
  const data = await res.json();
  return data.result ? JSON.parse(data.result) : [];
}

async function redisSet(leads) {
  await fetch(`${REDIS_URL}/set/${REDIS_KEY}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(JSON.stringify(leads)),
  });
}

const hasRedis = Boolean(REDIS_URL && REDIS_TOKEN);

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const leads = hasRedis ? await redisGet() : global.__cavLeadsMemory;
      return res.status(200).json({ leads, storage: hasRedis ? "upstash-redis" : "memory" });
    }

    if (req.method === "POST") {
      const lead = req.body || {};
      if (!lead.name || !lead.phone) {
        return res.status(400).json({ error: "name and phone are required" });
      }
      const leads = hasRedis ? await redisGet() : global.__cavLeadsMemory;
      const newLead = {
        id: lead.id || Date.now(),
        name: lead.name,
        email: lead.email || "",
        phone: lead.phone,
        service: lead.service || "General Enquiry",
        message: lead.message || "",
        time: lead.time || new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
      };
      const updated = [...leads, newLead];
      if (hasRedis) {
        await redisSet(updated);
      } else {
        global.__cavLeadsMemory = updated;
      }
      return res.status(200).json({ leads: updated, storage: hasRedis ? "upstash-redis" : "memory" });
    }

    if (req.method === "DELETE") {
      if (hasRedis) {
        await redisSet([]);
      } else {
        global.__cavLeadsMemory = [];
      }
      return res.status(200).json({ leads: [] });
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", detail: String(err) });
  }
}
