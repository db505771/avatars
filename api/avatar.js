
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyg1Mrpr627hrUDarUCkcwzuTQ87MrZajQwTygi8KgPDedeausO-Rlliab1UwCOfcj4/exec";

const MEMBERS = [
  "maddie",
  "abbie",
  "lily",
  "danny",
  "baddie",
  "gladdie"
];

export default async function handler(req, res) {
  try {
    const name = String(
      req.query.name || ""
    ).toLowerCase().trim();

    const type = String(
      req.query.type || "headshot"
    ).toLowerCase().trim();

    if (!MEMBERS.includes(name)) {
      return res.status(404).send("Member not found");
    }

    if (!["headshot", "full"].includes(type)) {
      return res.status(400).send("Invalid avatar type");
    }

    // Retrieve latest Roblox avatar URL
    const response = await fetch(
      SCRIPT_URL +
      "?name=" + encodeURIComponent(name) +
      "&type=" + encodeURIComponent(type) +
      "&t=" + Date.now(),
      {
        cache: "no-store",
        signal: AbortSignal.timeout(15000)
      }
    );

    if (!response.ok) {
      throw new Error("Avatar API unavailable");
    }

    const data = await response.json();

    if (!data.success || !data.imageUrl) {
      throw new Error(
        data.error || "Avatar unavailable"
      );
    }

    // Download the latest avatar
    const image = await fetch(data.imageUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000)
    });

    if (!image.ok) {
      throw new Error("Image download failed");
    }

    const buffer = Buffer.from(
      await image.arrayBuffer()
    );

    res.setHeader(
      "Content-Type",
      "image/png"
    );

    // Browser revalidation
    res.setHeader(
      "Cache-Control",
      "public, max-age=0, must-revalidate"
    );

    // Vercel cache: 60 seconds
    // Background refresh: 5 minutes
    res.setHeader(
      "Vercel-CDN-Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300"
    );

    return res.status(200).send(buffer);

  } catch (error) {
    res.setHeader(
      "Cache-Control",
      "no-store"
    );

    return res.status(503).send(
      "Avatar temporarily unavailable: " +
      error.message
    );
  }
}
