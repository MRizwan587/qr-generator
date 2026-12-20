const QRCode = require("qrcode");

const ALLOWED_EC_LEVELS = new Set(["L", "M", "Q", "H"]);

function parseHexColor(value, fallback) {
  if (typeof value === "string" && /^#?[0-9a-fA-F]{6}$/.test(value)) {
    return value.startsWith("#") ? value : `#${value}`;
  }
  return fallback;
}

module.exports = async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed. Use GET." });
  }

  const rawText = req.query.text;
  const rawSize = req.query.size;
  const rawColor = req.query.color;
  const rawBg = req.query.bg;
  const rawEc = req.query.ec;
  const rawMargin = req.query.margin;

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

  // 4. Validate optional foreground & background hex colors
  const darkColor = parseHexColor(rawColor, "#000000");
  const lightColor = parseHexColor(rawBg, "#ffffff");

  // 5. Validate optional error correction level (L, M, Q, H)
  const ecUpper = typeof rawEc === "string" ? rawEc.toUpperCase() : "M";
  const errorCorrectionLevel = ALLOWED_EC_LEVELS.has(ecUpper) ? ecUpper : "M";

  // 6. Validate optional margin (0 to 8, default 2)
  let margin = parseInt(rawMargin, 10);
  if (Number.isNaN(margin)) {
    margin = 2;
  }
  margin = Math.min(8, Math.max(0, margin));

  try {
    // Generate QR code as a PNG image buffer in memory
    const pngBuffer = await QRCode.toBuffer(rawText, {
      type: "png",
      width: size,
      margin,
      errorCorrectionLevel,
      color: {
        dark: darkColor,
        light: lightColor,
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
