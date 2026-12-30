<div align="center">

# 🎤 Feride Ataşehir

**A stage-lit website for a live music meyhane in Istanbul.**

<sub>🇹🇷 Ataşehir'deki canlı müzikli meyhane Feride için hazırlanan, sahnesi üç boyutlu web sitesi.</sub>

<p>
<a href="https://feride-atasehir.nice-try-dude.workers.dev"><img src="https://img.shields.io/badge/LIVE-Open%20the%20site-B3121D?style=for-the-badge" alt="Live site" /></a>
<img src="https://img.shields.io/badge/Three.js-0.170-000000?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js 0.170" />
<img src="https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Workers" />
<img src="https://img.shields.io/badge/HTML%20%2F%20CSS-no%20framework-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML%20%2F%20CSS no%20framework" />
</p>

<img src="docs/screenshots/home.jpg" width="100%" alt="Feride home page" />

</div>

## What it is
The page opens on a 3D stage: curtains, a bulb sign and a microphone. As you scroll, the lights and camera follow the weekly programme.

## Screens
<table><tr>
<td align="center" width="33%"><img src="docs/screenshots/artist.jpg" width="100%" alt="Weekly artists" /><br /><sub><b>Weekly artists</b></sub></td>
<td align="center" width="33%"><img src="docs/screenshots/new-year.jpg" width="100%" alt="New Year menu" /><br /><sub><b>New Year menu</b></sub></td>
<td align="center" width="33%"><img src="docs/screenshots/booking.jpg" width="100%" alt="Booking" /><br /><sub><b>Booking</b></sub></td>
</tr></table>

<p align="center"><img src="docs/screenshots/mobile.jpg" width="280" alt="Feride on a phone" /></p>

## Highlights
- **3D stage** built in Three.js that reacts to scrolling.
- **Knows the day.** The headline shows who is on tonight.
- **Booking through WhatsApp.** The form writes the message, the guest sends it. The site stores nothing.
- Restaurant data for search engines, a share image and self-hosted fonts.

## Run it
```bash
python3 -m http.server 8360
```
After changing `src/sahne.js`, rebuild the stage:
```bash
sh src/build.sh
```

The Feride name, logo and artist photos belong to their owners.
