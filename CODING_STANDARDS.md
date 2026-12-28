# Coding standards

For reviewers. `npm run build` and `npm run check:layout` cover types, links, retired interface names, filler and AI-sounding words, image weight, broken images and cut-off text. They do not check these:

- **Pictures tell the truth.** Open every added or changed image. Its alt text, caption and marks describe what is in the picture, including which way the ball or disc flies.
- **Copy rules hold.** The rules in PRODUCT.md, "Capabilities and Constraints", on prices, AI claims, uploads and pages with owner-approved text.
- **Steps work in the app.** Check each instruction against the tracer repo's `origin/main`: the control exists, does what the page says, and exists in that sport and on that device.
- **Pages agree.** A fact stated on several pages (limits, trials, what the Mac app has) comes from one value in `src/data/`.
- **Shapes and shadows follow DESIGN.md.** Compare each corner radius and shadow with its "Shapes" and "Elevation & Depth" sections. A new pattern gets its own entry under "Components".
