# Primeline Auto International website

Next.js frontend with a 3D landing page (React Three Fiber). No backend or database.

```
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start
```

- `src/lib/site.ts`: phone numbers, email, address, brands, services, menu. Edit facts here.
- `src/app/*/page.tsx`: one folder per menu tab.
- `src/components/EnquiryForm.tsx`: builds a WhatsApp or email message. `/enquire?brand=toyota` preselects a brand.
- `src/components/three/`: the three cars, their studio, the container ship and its sea, and the export globe.
- `public/models/`: the car and ship files, shrunk from free Sketchfab models (CC BY 4.0). The licence asks for the makers to be credited: that is in `public/models/CREDITS.txt`, so keep the file.

To add a brand, put its logo in `public/brands/<slug>.webp` and add it to a category in `BRAND_GROUPS` (Brands page) or `MACHINERY_GROUPS` (Machinery page) in `site.ts`. (The brands listed in `SVG_LOGOS` use `.svg` logos instead.)
- `src/components/ServiceArt.tsx`: the Services pictures. The ship is 3D (`ShipArt.tsx`, with `public/ship.webp` as its still picture); the rest are SVG, animated in `globals.css`.
- `src/lib/motion.ts`: animations follow the visitor's system setting unless they press "Play animations" on the home page, which shows only when their system asks for less movement.

## AI chat

`src/app/api/chat/route.ts` sends the conversation to Google Gemini and streams the reply. It uses `gemini-3.1-flash-lite`, and also asks `gemini-3.5-flash-lite` if the first fails, is over its free limit or has not started within 0.6 seconds. The four suggested questions have ready answers in `Chat.tsx`, so they appear at once and use none of the free limit. Company facts come from `site.ts`; the assistant's instructions are in `src/lib/assistant.ts`.

It needs `GEMINI_API_KEY`: in `.env.local` on your computer, and in the project's Environment Variables on Vercel. Never commit the key. Without a key, or once the free limits are used up, the chat offers WhatsApp instead.

Google's rules for the free tier:

- It may not serve visitors in the EEA, Switzerland or the UK. They see WhatsApp instead. After turning on billing for the key's Google project, set `GEMINI_PAID=true` to include them.
- Google may read messages and use them to improve its products. The chat window says so.
