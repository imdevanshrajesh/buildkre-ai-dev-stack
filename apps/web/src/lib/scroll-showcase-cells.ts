import type { NotebookCell } from "./web-gpu-cells";

export const SCROLL_SHOWCASE_CELLS: NotebookCell[] = [
  {
    id: "stage-1a-hero",
    title: "Stage 1A (0% Keyframe) — Universal Hero Product Prompt",
    note: "Generate the assembled product shot in horizontal 16:9 orientation against a pure #050505 backdrop so canvas edges stay invisible.",
    code: `Three-quarter studio hero shot of [PRODUCT, e.g., matte black wireless over-ear headphones], centered in a horizontal 16:9 frame. Deep black background (#050505) with subtle gradient falloff, soft rim lighting outlining the silhouette and edges, controlled reflections on smooth metal, matte polymer, and leather textures. Cinematic lighting, high contrast, luxury tech aesthetic, sharp focus, shallow depth of field. No clutter, no text, no added logos. Shot with a professional DSLR, 85mm lens, f/1.8, ultra-high resolution, photorealistic, Apple-level product shoot, dramatic mood, modern and elegant.`,
  },
  {
    id: "stage-1b-exploded",
    title: "Stage 1B (50–70% Keyframe) — Exploded View Prompt",
    note: "Attach your Stage 1A hero frame as visual reference so camera framing, studio rim lighting, and background match identically.",
    code: `Exploded technical diagram view of the exact same [PRODUCT, e.g., matte black over-ear headphones], every component precisely separated and floating in perfect alignment along a clean axis, suspended in mid-air against the identical deep black studio background (#050505). Visible internal structure including [INTERNAL COMPONENTS, e.g., copper voice coils, 30mm acoustic drivers, neodymium magnets, multi-layer PCBs, microphone arrays, ear cushion padding layers, and anodized metal headband frame]. Hyper-realistic product visualization, ultra-sharp focus, studio rim lighting identical to the hero shot, soft highlights tracing each component, controlled reflections on matte and metal surfaces. Cinematic lighting, high contrast, luxury engineering aesthetic, no labels, no annotations, no text. Photorealistic, ultra-high resolution, Apple-style industrial design render, dramatic and clean.`,
  },
  {
    id: "stage-2-transition",
    title: "Stage 2 (Keyframe Transition) — Disassembly Video Prompt",
    note: "Use Stage 1A as the start frame and Stage 1B as the end frame, then export or upscale at 30 FPS.",
    code: `Smoothly transition from the assembled product to the exploded view, slow-motion professional internal tech showcase, Apple-style animation, high-quality 3D explosion with deliberate, fluid disassembly of the outer shells and parts before settling cleanly into the exploded view. Maintain locked camera framing, steady studio rim lighting, and pure #050505 black background throughout with zero flicker or camera shake.`,
  },
  {
    id: "stage-3-frames",
    title: "Stage 3 (Frame Extraction) — 30 FPS Scroll Sequence",
    note: "Extract 120–240 numbered frames into public/frames/ for deterministic HTML5 Canvas scrubbing.",
    code: `mkdir -p public/frames
ffmpeg -i transition.mp4 -vf "fps=30,scale=1920:-2" -c:v libwebp -quality 84 public/frames/frame_%04d.webp

# Or extract JPG frames:
# ffmpeg -i transition.mp4 -vf "fps=30,scale=1920:-2" -q:v 3 public/frames/frame_%04d.jpg`,
  },
  {
    id: "stage-4-website",
    title: "Stage 4 (0–100% Scroll) — Master Website Build Prompt",
    note: "Paste into your coding agent once public/frames/ is populated to generate the Next.js + Framer Motion + Canvas scrollytelling experience.",
    code: `Design and build a hyper-premium, dark-mode scrollytelling product landing page for [PRODUCT NAME, e.g., Sony WH-1000XM6] in Next.js App Router, Tailwind CSS, and Framer Motion, driven by a sticky HTML5 Canvas playing the image sequence in public/frames/.

1. Seamless Background: Match the page and canvas background (#050505) to the frame edges so the product floats in a unified void with a subtle studio radial glow (#050505 -> #050815). Secondary surface #0A0A0C, headings text-white/90 (subtle white-to-#00D6FF accent gradient), body text-white/60, primary accent #0050FF, secondary #00D6FF.
2. Apple-Style Sticky Navbar: Fixed compact glassmorphism bar (rgba(5,5,5,0.75) + backdrop blur) that starts transparent at scroll 0 and fades in on scroll. Left: product title; Center: Overview, Technology, Architecture, Specs, Buy; Right: gradient-bordered CTA button.
3. Sticky Canvas (~450vh container): DPR-aware centered contain scaling, immediate frame-0 paint, batched frame preloading, smooth useScroll + useSpring scrubbing, and prefers-reduced-motion fallback.
4. Synchronized Copy Beats:
   - 0–15% (Centered): Hero product headline, crisp tagline, supporting line.
   - 15–40% (Left): Engineering reveal headline and concise subcopy on internal structure.
   - 40–65% (Right): Core intelligence / sensor & processor breakdown (3 punchy bullets).
   - 65–85% (Left/Centered): Craftsmanship & performance copy highlighting drivers and materials.
   - 85–100% (Centered): Graceful reassembly into final hero pose with closing headline, primary CTA button, and secondary specs link.`,
  },
];
