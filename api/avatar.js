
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
    const name = String(req.query.name || "")
      .toLowerCase()
      .trim();

    if (!MEMBERS.includes(name)) {
      return res.status(404).send("Member not found");
    }

    // Get the latest Roblox avatar URL
    const response = await fetch(
      SCRIPT_URL + "?name=" + encodeURIComponent(name),
      {
        signal: AbortSignal.timeout(15000)
      }
    );

    if (!response.ok) {
      throw new Error("Avatar API unavailable");
    }

    const data = await response.json();

    if (!data.success || !data.imageUrl) {
      throw new Error("Avatar unavailable");
    }

    // Download the latest avatar
    const image = await fetch(data.imageUrl, {
      signal: AbortSignal.timeout(10000)
    });

    if (!image.ok) {
      throw new Error("Image download failed");
    }

    const buffer = Buffer.from(
      await image.arrayBuffer()
    );

    // Return the actual image
    res.setHeader("Content-Type", "image/png");

    // Browser cache: 30 seconds
    res.setHeader(
      "Cache-Control",
      "public, max-age=30"
    );

    // Vercel cache: 5 minutes
    // Serve old image during background refresh
    res.setHeader(
      "Vercel-CDN-Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=86400"
    );

    return res.status(200).send(buffer);

  } catch (error) {
    res.setHeader("Cache-Control", "no-store");

    return res.status(503).send(
      "Avatar temporarily unavailable"
    );
  }
}
