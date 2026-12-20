# QR Code Generator

A beginner-friendly Cloud Computing project built with static HTML/CSS/JS and a Node.js Vercel Serverless Function.

## Features
- Generate a PNG QR code from any link or text (up to 500 characters)
- Select QR size (`200`, `300`, or `500` px) and custom QR color
- Download the generated QR code as a PNG file
- Input validation and error messages on the page
- 1-day HTTP caching (`Cache-Control: public, max-age=86400, s-maxage=86400`)
- No database required

## Tech Stack
- **Frontend:** `index.html` (Vanilla HTML, CSS, JavaScript)
- **Backend:** `api/qr.js` (Node.js Serverless Function on Vercel)
- **Library:** [`qrcode`](https://www.npmjs.com/package/qrcode)
- **Hosting & CI/CD:** GitHub + Vercel

## Project Structure
```text
qr-generator/
├── api/
│   └── qr.js        # Serverless backend endpoint (GET /api/qr)
├── index.html       # Frontend UI
├── package.json     # Project metadata and qrcode dependency
├── .gitignore       # Ignores node_modules and .vercel
└── README.md        # Project documentation
```

## API Endpoint
`GET /api/qr?text=hello&size=300&color=%23000000`

- `text` (required): Text or URL (1–500 characters)
- `size` (optional): Image width in pixels, clamped between `100` and `800` (default `300`)
- `color` (optional): 6-digit hex color (default `#000000`)

## Run Locally
```bash
npm install
npx vercel dev
```
Then open `http://localhost:3000`.
