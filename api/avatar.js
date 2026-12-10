
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyg1Mrpr627hrUDarUCkcwzuTQ87MrZajQwTygi8KgPDedeausO-Rlliab1UwCOfcj4/exec";

export default async function handler(req, res) {
  try {
    const name = String(req.query.name || "")
      .toLowerCase()
      .trim();

    const members = [
      "maddie",
      "abbie",
      "lily",
      "danny",
      "baddie",
      "gladdie"
    ];

    if (!members.includes(name)) {
      return res.status(404).send("Member not found");
    }

    const response = await fetch(
      SCRIPT_URL + "?name=" + encodeURIComponent(name)
    );

    const data = await response.json();

    if (!data.success || !data.imageUrl) {
      return res.status(404).send("Avatar unavailable");
    }

    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, max-age=0"
    );

    return res.redirect(302, data.imageUrl);

  } catch (error) {
    return res.status(500).send("Unable to load avatar");
  }
}
