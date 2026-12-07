# Project verification

For every website change, render the updated site in a browser using the available browser skill or browser tools. Inspect the result at desktop and mobile viewport sizes, including the changed interaction where applicable, before reporting completion. If browser verification is unavailable, explain the limitation rather than claiming it was completed.

Before every git commit, review any new or changed image and video assets for web delivery. Optimize their formats, dimensions, and compression as appropriate while preserving visual fidelity on high-density (Retina) displays. Avoid repeatedly recompressing assets that are already optimized.

After a requested git commit and push, check the GitHub Actions workflow for that commit and verify that the build and deployment succeed. Then validate the relevant changes at the production URL, https://blog.evianzhow.com, before reporting a successful deployment. If either check cannot be completed, report its status and the limitation clearly.

# Visual design language

The site has a warm editorial minimalist style: a personal portfolio with the typography and pacing of a contemporary magazine, softened by tactile, paper-like colors and a playful personal touch.

- Use generous whitespace, restrained layouts, thin dividers, and a clear hierarchy. Favor spacious asymmetric compositions on desktop and a readable single-column flow on mobile.
- Pair expressive, oversized Instrument Serif headings with clean DM Sans body text and small, letter-spaced labels. Use the existing type scale and responsive sizing as a guide.
- Build on the existing theme tokens: warm ivory and beige surfaces, dark charcoal text, muted earth tones, and a restrained terracotta accent. Dark mode should retain the same warm character and readable contrast.
- Use softly rounded project cards, pill-shaped buttons and tags, subtle hover movement, and minimal ornament. Let project imagery and device mockups provide visual interest rather than adding decorative UI.
- Keep the tone personal, thoughtful, and approachable. Preserve small moments of personality, such as Nami in the footer, without crowding the content.
- Reuse existing components, styles, and color variables where practical; make new pages feel consistent in both themes and at desktop and mobile sizes.
