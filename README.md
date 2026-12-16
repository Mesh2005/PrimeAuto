# Prime Auto International website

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
- `src/components/three/`: the car, its studio and the export globe, all built in code.

To add a brand, put its logo in `public/brands/<slug>.svg` and add it to `BRANDS` in `site.ts`.
- `src/components/ServiceArt.tsx`: the Services illustrations (SVG, animated in `globals.css`).
- `src/lib/motion.ts`: animations follow the visitor's system setting unless they use the switch in the footer.
