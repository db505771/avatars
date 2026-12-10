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

    const response = await fetch(
      SCRIPT_URL + "?name=" + encodeURIComponent(name)
    );

    const data = await response.json();

    if (!data.success || !data.imageUrl) {
      return res.status(503).send("Avatar unavailable");
    }

    const image = await fetch(data.imageUrl);

    if (!image.ok) {
      throw new Error("Image download failed");
    }

    const buffer = Buffer.from(await image.arrayBuffer());

    res.setHeader("Content-Type", "image/png");

    res.setHeader(
      "Cache-Control",
      "public, max-age=60"
    );

    res.setHeader(
      "Vercel-CDN-Cache-Control",
      "public, s-maxage=600, stale-while-revalidate=3600"
    );

    return res.status(200).send(buffer);

  } catch (error) {
    res.setHeader("Cache-Control", "no-store");

    return res.status(503).send(
      "Unable to load avatar: " + error.message
    );
  }
}
