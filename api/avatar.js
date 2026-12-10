
const MEMBERS = {
  maddie: "5584737019",
  abbie: "5584746078",
  lily: "5733493212",
  danny: "5734125529",
  baddie: "5590395638",
  gladdie: "5590393051"
};

export default async function handler(req, res) {
  try {
    const name = String(req.query.name || "")
      .toLowerCase()
      .trim();

    if (!Object.hasOwn(MEMBERS, name)) {
      return res.status(404).send("Member not found");
    }

    const userId = MEMBERS[name];

    const url =
      "https://thumbnails.roblox.com/v1/users/avatar-headshot" +
      "?userIds=" + userId +
      "&size=420x420" +
      "&format=Png" +
      "&isCircular=false";

    const response = await fetch(url, {
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      throw new Error("Roblox API unavailable");
    }

    const data = await response.json();
    const avatar = data.data?.[0];

    if (
      !avatar ||
      avatar.state !== "Completed" ||
      !avatar.imageUrl
    ) {
      return res.status(503).send("Avatar unavailable");
    }

    res.setHeader(
      "Cache-Control",
      "public, max-age=60"
    );

    res.setHeader(
      "Vercel-CDN-Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600"
    );

    return res.redirect(302, avatar.imageUrl);

  } catch (error) {
    res.setHeader("Cache-Control", "no-store");

    return res.status(503).send(
      "Unable to load avatar. Please try again."
    );
  }
}
