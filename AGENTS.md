# asystems

## Purpose and audience

Build a commercial website for asystems, a software studio in Argentina. The primary conversion is a qualified project inquiry. Visitors include independent professionals and local business owners who may open a personalized email on their phone and have never heard of the studio.

- In the first mobile viewport, make it clear what we offer, who benefits and how to get in touch. Keep the headline and primary action visible while media loads.
- Write natural Argentine Spanish with voseo. Use concrete benefits like making it easier to request a quote, sell online or reduce repetitive tasks. Describe web development first, then custom software, automation and AI where useful.
- Default actions are “Hablemos de tu proyecto” and “Explorar servicios”. Send visitors to a meaningful destination. Keep contact details configurable. Never show submission success without confirmation.
- Present only asystems and its own capabilities. Never invent customers, metrics, testimonials, prices, promises, team size or contact information.

## Visual production rule — code only

All visual artwork must be reproducible from the project's source code. This applies to exploration, prototypes, production, mockups, social previews, icons and fallbacks.

- Never invoke generative image, video, texture or 3D asset tools. Do not use AI imagery, even as a temporary placeholder, reference input for tracing, texture, embedded data URI or background. Code assistants may write implementation code.
- Build visuals from semantic HTML, CSS, original SVG paths, Canvas, procedural meshes, shader math and programmatic lights. Create reflections with procedural environments, gradients or studio light geometry. No downloaded artwork, photos, HDRIs, stock video, prebuilt scenes or external visual asset APIs. Licensed fonts and code libraries are allowed.
- Keep the entire experience focused on the studio, its services, process and contact. Do not paste screenshots of reference sites into the design.
- Prefer live rendering. If a static export is required (e.g. social card), include the deterministic generator, parameters and regeneration command. Use a lightweight CSS or inline SVG composition for the first paint and fallback.
- Screenshots and recordings of rendered pages are for analysis and QA. Keep them outside shipped assets. Document the source of each major visual and check runtime network requests for unexpected asset downloads.

## Art direction

Create the feeling of a bright, welcoming technology showroom in the near future. Use editorial scale, generous space, precise alignment and soft daylight. Draw inspiration from KOTA, Metalab, Nothing and Lusion. Create original compositions and assets.

- Set the lowercase wordmark “asystems” in Satoshi Black with tight optical spacing. Use Satoshi Bold for headings and Regular or Medium for copy. Use licensed files and declare a fallback.
- Use white #FFFFFF and glacial white #F5F7FA for backgrounds, obsidian #111318 for text, platinum #E1E6ED for subtle separators, crystal blue #DCE8FF for light and cobalt #304FFE for key actions. Check contrast for actual color pairs.
- Give the signature sculpture a recognizable silhouette, with optical glass, white ceramic and restrained cobalt detail. Use lighting and motion to focus attention. Keep text legible over every frame.
- Industrial styling belongs to Engineering Lab. Avoid terminal motifs, exposed technical grids, HUDs, code decorations, dark neon, generic SaaS card grids and excessive glass panels.
- Treat visual references as inspiration. Preserve the chosen direction across tasks. Follow the latest approved concept when one exists.

## Motion and mobile

- Compose for portrait and desktop independently. Reframe the camera and adjust the order and timing of the visual story for touch. Avoid hover dependencies, forced scroll, long pinned sequences and loading gates.
- Give each animation a purpose. Reserve strong motion for the signature experience. Keep reading, navigation and contact predictable.
- Render meaningful HTML first. Defer optional 3D, provide a composed static fallback, adapt pixel ratio and pause rendering offscreen or in hidden tabs. Release resources on teardown.
- Honor prefers-reduced-motion. Keep all information and actions usable without WebGL. Support keyboard navigation, visible focus and comfortable touch targets.

## Working in this repository

- Inspect existing code, package manager, scripts, local instructions and approved design decisions before changing anything. Preserve unrelated work.
- For design research, use Web Design Studio when available. Read its documentation and use its actual commands. If unavailable, report the limitation and use available browser tools. Separate observations from guesses. Reuse existing findings for routine changes.
- In a new project prefer Astro, TypeScript and CSS design tokens. Add Three.js or GSAP only for interactions that benefit from them. Prefer native scrolling. Keep the build compatible with Cloudflare Pages.
- Centralize contact configuration and reusable commercial content. Keep sector-specific pages possible without building unrequested routes.
- Scope changes to the current task. Avoid new dependencies for simple effects. Never commit credentials or expose secrets in client code. Do not publish or contact real leads without explicit authorization.

## Verification

- Run the relevant checks from the repository and a production build when applicable. For visual changes, inspect the result in a browser at phone and desktop sizes, including 390 × 844 and 1440 × 900. Check 360 px width for clipping.
- Check the first viewport, scroll transitions, touch and keyboard navigation, contact paths, console errors, reduced motion and fallback behavior for affected features. Use screenshots for composition and live interaction for motion.
- For release audits aim for Lighthouse performance ≥90 mobile and ≥95 desktop, accessibility and SEO ≥95, LCP ≤2.5 s, CLS ≤0.1 and field INP ≤200 ms. Treat these as goals. Report measured results with conditions, distinguish emulation from physical hardware and identify untested areas.
- Summarize changes, verification and missing configuration. Keep one-off milestones and approval checkpoints in the current task prompt.
