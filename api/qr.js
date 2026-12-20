const QRCode = require("qrcode");

module.exports = async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed. Use GET." });
  }

  // Read query parameters from /api/qr?text=...&size=300&color=%23000000
  const rawText = req.query.text;
  const rawSize = req.query.size;
  const rawColor = req.query.color;

  // 1. Validate text: must not be empty
  if (typeof rawText !== "string" || rawText.trim().length === 0) {
    return res.status(400).json({ error: "Please enter some text or a link." });
  }

  // 2. Validate text length: max 500 characters
  if (rawText.length > 500) {
    return res
      .status(400)
      .json({ error: "Text is too long. Maximum 500 characters allowed." });
  }

  // 3. Validate and limit size between 100 and 800 (default: 300)
  let size = parseInt(rawSize, 10);
  if (Number.isNaN(size)) {
    size = 300;
  }
  size = Math.min(800, Math.max(100, size));

  // 4. Validate optional hex color (default: #000000)
  let darkColor = "#000000";
  if (typeof rawColor === "string" && /^#?[0-9a-fA-F]{6}$/.test(rawColor)) {
    darkColor = rawColor.startsWith("#") ? rawColor : `#${rawColor}`;
  }

  try {
    // Generate QR code as a PNG image buffer in memory (no database or disk needed)
    const pngBuffer = await QRCode.toBuffer(rawText, {
      type: "png",
      width: size,
      margin: 2,
      color: {
        dark: darkColor,
        light: "#ffffff",
      },
    });

    // Return PNG image and cache it for 1 day (86400 seconds)
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    return res.status(200).send(pngBuffer);
  } catch (err) {
    console.error("QR generation failed:", err);
    return res.status(500).json({ error: "Failed to generate QR code." });
  }
};
