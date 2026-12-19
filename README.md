# PrimeLines Auto website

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

## Chat

`src/components/Chat.tsx` is the chat button at the bottom left. It answers from set replies: five quick questions, and typed questions matched by keyword (`KEYWORDS`). Nothing is sent to a server. Questions it cannot answer point to an enquiry or WhatsApp. Company facts in the replies come from `site.ts`.

## Enquiry emails

"Send by email" on the enquiry form emails the enquiry straight to `info@primelinesauto.com`
(`src/app/api/enquiry/route.ts`) through [Resend](https://resend.com). Set these environment variables,
in `.env.local` for local runs and in the hosting panel (Hostinger: the Node.js app's environment
variables) for the live site, then rebuild:

| Variable         | Value                                                                               |
| ---------------- | ----------------------------------------------------------------------------------- |
| `RESEND_API_KEY` | an API key from Resend (API Keys, "Sending access")                                 |
| `ENQUIRY_FROM`   | optional sender, defaults to `PrimeLines Auto website <website@primelinesauto.com>` |
| `ENQUIRY_TO`     | optional inbox for enquiries, defaults to `info@primelinesauto.com`                 |

The sender's domain, `primelinesauto.com`, must be verified in Resend (Domains), by adding the DNS
records Resend shows to the domain's DNS at Spaceship. They sit beside Spacemail's records: keep
Spacemail's MX records and its one SPF record at `@` as they are. `website@` does not need to be a
mailbox. Emails arrive in the info@ inbox and Reply goes to the visitor's email. Without the key the
form tells visitors it couldn't send and offers WhatsApp and their own email app instead.

Before the domain is verified, set `ENQUIRY_FROM` to `PrimeLines Auto website <onboarding@resend.dev>`
and `ENQUIRY_TO` to the email address the Resend account was made with: Resend's test sender can only
send to that address. Remove both once the domain is verified.
