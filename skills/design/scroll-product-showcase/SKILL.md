---
name: scroll-product-showcase
description: Builds Apple-style 3D scrollytelling product preview websites in Next.js with sticky HTML5 Canvas image-sequence playback, exploded-view disassembly beats, seamless background matching, and stage-specific asset prompts.
---

# Scroll Product Showcase (Apple-Style 3D Product Scrollytelling)

Create cinematic, scroll-driven product preview landing pages where scrolling smoothly drives a high-resolution HTML5 Canvas image sequence—disassembling a flagship product into an exploded technical view and reassembling it in sync with editorial storytelling beats.

## Activation Conditions

Use this skill when the user asks to:
- Build an Apple-style 3D scrollytelling product preview or reveal website.
- Generate stage-specific image, transition video, or website prompts for a product showcase (headphones, phones, laptops, watches, cameras, wearables, hardware).
- Implement a sticky full-viewport HTML5 Canvas image-sequence player synchronized with Framer Motion scroll progress and storytelling copy.

Do **not** use this skill for Blender scene/film production (`procedural-blender-animation`), headless Web GPU batch rendering (`blender-web-gpu`), or standard multi-page SaaS dashboards (`frontend-design`).

## End-to-End 4-Stage Pipeline

Each stage uses a dedicated prompt tuned for its exact timing and role in the sequence. Always replace `[PRODUCT]` and `[INTERNAL COMPONENTS]` with the target hardware details (shown below with matte-black over-ear headphones as the reference example).

---

### Stage 1 — Product Keyframe Prompts (Start & Peak Exploded Frames)

Generate both keyframes in **horizontal 16:9 orientation** on an identical deep charcoal/black studio backdrop (`#050505`) so the start and end frames align cleanly during interpolation.

#### 1A. Universal Hero Frame (`0%` Scroll — Assembled Beauty Shot)

Use this prompt to generate the clean hero frame (or restyle an uploaded product reference photo):

```text
Three-quarter studio hero shot of [PRODUCT, e.g., matte black wireless over-ear headphones], centered in a horizontal 16:9 frame. Deep black background (#050505) with subtle gradient falloff, soft rim lighting outlining the silhouette and edges, controlled reflections on smooth metal, matte polymer, and leather textures. Cinematic lighting, high contrast, luxury tech aesthetic, sharp focus, shallow depth of field. No clutter, no text, no added logos. Shot with a professional DSLR, 85mm lens, f/1.8, ultra-high resolution, photorealistic, Apple-level product shoot, dramatic mood, modern and elegant.
```

#### 1B. Exploded View Frame (`50–70%` Scroll — Peak Technical Disassembly)

Feed the Stage 1A hero image as the visual reference so lighting, perspective, and background color remain identical:

```text
Exploded technical diagram view of the exact same [PRODUCT, e.g., matte black over-ear headphones], every component precisely separated and floating in perfect alignment along a clean axis, suspended in mid-air against the identical deep black studio background (#050505). Visible internal structure including [INTERNAL COMPONENTS, e.g., copper voice coils, 30mm acoustic drivers, neodymium magnets, multi-layer PCBs, microphone arrays, ear cushion padding layers, and anodized metal headband frame]. Hyper-realistic product visualization, ultra-sharp focus, studio rim lighting identical to the hero shot, soft highlights tracing each component, controlled reflections on matte and metal surfaces. Cinematic lighting, high contrast, luxury engineering aesthetic, no labels, no annotations, no text. Photorealistic, ultra-high resolution, Apple-style industrial design render, dramatic and clean.
```

---

### Stage 2 — Keyframe Transition Video Prompt (Start → Exploded)

Upload the Stage 1A image as the **start frame** and Stage 1B as the **end frame** into an image-to-video generator, then apply this timing-focused motion prompt:

```text
Smoothly transition from the assembled product to the exploded view, slow-motion professional internal tech showcase, Apple-style animation, high-quality 3D explosion with deliberate, fluid disassembly of the outer shells and parts before settling cleanly into the exploded view. Maintain locked camera framing, steady studio rim lighting, and pure #050505 black background throughout with zero flicker or camera shake.
```

Export or upscale the resulting clip at **30 FPS** for smooth scroll scrubbing.

---

### Stage 3 — Video-to-Frame Sequence Extraction

Convert the transition video into a numbered frame sequence (typically **120 to 240 frames** at **30 FPS**) and place them in `public/frames/` (e.g., `public/frames/frame_0001.webp` or `frame_0001.jpg`).

Local `ffmpeg` extraction (recommended for deterministic quality and file size):

```bash
mkdir -p public/frames
ffmpeg -i transition.mp4 -vf "fps=30,scale=1920:-2" -c:v libwebp -quality 84 public/frames/frame_%04d.webp
```

If using JPG instead of WebP:

```bash
ffmpeg -i transition.mp4 -vf "fps=30,scale=1920:-2" -q:v 3 public/frames/frame_%04d.jpg
```

**Playback Sequence Strategy**:
- If your video goes only `assembled → exploded` (e.g., 120 frames), map scroll progress `0% → 75%` forward through frames `1 → 120` and `75% → 100%` smoothly in reverse (`120 → 1`) for seamless reassembly—or extract a full 240-frame round-trip sequence.
- Keep individual frames lightweight (`~40–100 KB` WebP/JPG) so total preload stays fast without sacrificing crisp edges.

---

### Stage 4 — Website Implementation Architecture

#### Visual Direction & Seamless Background Matching
- **Seamless Void**: Eyedrop the outer edge color of frame 1 (default `#050505`) and set `body` + canvas container background to that exact hex value so frame edges are 100% invisible.
- **Color System**:
  - Primary background: `#050505`
  - Secondary surface: `#0A0A0C`
  - Subtle studio radial glow behind hero: `#050505` → `#050815`
  - Headings: `rgba(255, 255, 255, 0.92)` (with optional subtle white → accent gradient on hero display titles)
  - Body text: `rgba(255, 255, 255, 0.60)`
  - Brand accents: primary `#0050FF` (or product-matched brand hue) and secondary `#00D6FF` for hairline borders, focus states, and CTA accents.
- **Typography**: `Inter` / `SF Pro Display` / geometric grotesk, `tracking-tight`, tight editorial line-height on headings (`0.95–1.05`), clean `16–18px` body text.

#### Apple-Style Minimal Sticky Navbar
- Fixed at top, compact height (`h-12` to `h-14`).
- **Scroll Behavior**: Transparent / near-invisible at `scrollY === 0`, gently transitioning to `rgba(5, 5, 5, 0.75)` with `backdrop-blur-md` and a `1px` `rgba(255, 255, 255, 0.08)` bottom hairline after scrolling past ~24px.
- **Structure**: Left product title, centered minimal links (`Overview`, `Technology`, `Architecture`, `Specs`, `Buy`), right compact gradient-bordered CTA button.

#### Sticky HTML5 Canvas Engine (`~400vh`–`500vh` Scroll Container)
1. Wrap the scrollytelling experience in a tall relative container (`h-[450vh]`) containing a `sticky top-0 h-screen w-full overflow-hidden` stage.
2. Render frames on a full-viewport `<canvas>` rather than swapping `<img>` elements:
   - Scale canvas backing store by `Math.min(window.devicePixelRatio || 1, 2)` on mount and `resize`.
   - Draw the active frame centered with `contain` math (`Math.min(canvasW / imgW, canvasH / imgH)`) so the product never crops or distorts across desktop, tablet, and mobile viewports.
3. **Preloading**:
   - Load frame `0` first and paint immediately so First Contentful Paint / LCP is instant.
   - Preload remaining frames in small concurrent batches (`6–8` at a time) and store decoded `HTMLImageElement` references in a `useRef` array.
4. **Smooth Scrubbing**:
   - Drive progress (`0..1`) via Framer Motion `useScroll({ target: containerRef })` + `useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.25 })` (or `requestAnimationFrame` lerp).
   - Only redraw `<canvas>` when `Math.round(frameIndex)` actually changes (or on resize).
5. **Accessibility**:
   - Honor `prefers-reduced-motion: reduce` by rendering the hero frame cleanly and displaying the storytelling beats as a structured vertical layout without forced scroll-jacking.

#### Synchronized Storytelling Beats (`0%` → `100%` Scroll)

| Scroll Window | Frame State | Alignment | Copy & Visual Beat |
| :--- | :--- | :--- | :--- |
| `0% – 15%` | Assembled hero shot | Centered | Flagship product name, crisp 2–4 word tagline, subtle scroll indicator. |
| `15% – 40%` | Initial shell & part separation | Left-aligned | Engineering reveal: internal architecture, precision tolerances, materials. |
| `40% – 65%` | Peak exploded diagram | Right-aligned | Core intelligence: sensors, processors, array/chip breakdown (3 concise bullets). |
| `65% – 85%` | Internal detail highlights | Left or centered | Craftsmanship & performance: drivers, magnets, thermal/acoustic tuning. |
| `85% – 100%` | Reassembly to hero lock-in | Centered | Closing headline, concise summary, primary CTA button, secondary specs link. |

Keep text blocks constrained (`max-w-md` on side beats) with soft radial dark scrims behind text on smaller screens so overlays stay legible without obscuring the central hardware diagram.

---

### Master Website Generation Prompt (Ready-to-Use)

Customize the bracketed fields and paste directly when scaffolding the Next.js App Router landing page:

```text
Act as a senior creative developer and brand experience director specializing in Next.js App Router, Tailwind CSS, Framer Motion, and HTML5 Canvas scrollytelling.

Build a luxury, dark-mode scrollytelling product landing page for [PRODUCT NAME, e.g., Sony WH-1000XM6] using the pre-extracted image sequence in `public/frames/` ([FRAME COUNT, e.g., 240] frames named `frame_0001.webp`..`frame_0240.webp`).

Technical & Visual Requirements:
1. Seamless Background: Set page and canvas background to `#050505` (matching the image-sequence studio void) with a subtle radial glow (`#050505` to `#050815`) behind the stage so frame edges are completely invisible.
2. Color & Typography: Secondary surface `#0A0A0C`, headings in `text-white/90` (subtle white-to-`#00D6FF` gradient on hero display titles), body in `text-white/60`, accents `#0050FF` and `#00D6FF`. Use Inter / SF Pro Display with `tracking-tight`, tight editorial heading line-height, and `16–18px` body text.
3. Apple-Style Sticky Navbar: Fixed compact top bar (`rgba(5,5,5,0.75)` + backdrop blur) that starts transparent at scroll 0 and gently fades in on scroll. Left: `[PRODUCT TITLE]`; Center: `Overview`, `Technology`, `Architecture`, `Specs`, `Buy`; Right: gradient-bordered CTA button.
4. Sticky Canvas Sequence (`h-[450vh]`): Full-viewport sticky `<canvas>` using `useScroll` + `useSpring` for smooth frame scrubbing, DPR-aware `contain` scaling, immediate frame-0 paint, batched preloading of remaining frames, and `prefers-reduced-motion` fallback.
5. Synchronized Copy Beats (fade/slide in and out smoothly over scroll progress):
   - 0–15% (Centered): Hero product headline, tagline (e.g., "Silence, perfected."), and supporting line.
   - 15–40% (Left): Engineering reveal headline and concise subcopy about internal structure and custom components.
   - 40–65% (Right): Core technology headline and 3 punchy technical points highlighting sensors/processors in the exploded view.
   - 65–85% (Left/Centered): Craftsmanship & performance headline and subcopy focusing on core drivers/materials.
   - 85–100% (Centered): Reassembled final hero pose with closing headline, primary CTA button, and secondary specs link, followed by a clean technical specs grid and footer below the sticky track.
```

## Verification Checklist

Before finishing a scrollytelling product site:
1. Verify frame filenames and total frame count in `public/frames/` match the canvas loader config (no 404s in DevTools Network).
2. Confirm `#050505` (or eyedropped frame edge hex) matches the frame background seamlessly with no visible rectangle seam.
3. Test scrolling from `0% → 100% → 0%` at `375px` mobile, `768px` tablet, and `1440px` desktop to confirm overlays never overlap critical product parts or clip off-screen.
4. Verify `npm run lint` and `npm run build` succeed cleanly, and test `prefers-reduced-motion: reduce`.
