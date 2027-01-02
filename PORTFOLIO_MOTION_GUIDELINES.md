# Portfolio motion

Use Journey's moving chapter marker and Atlas's persistent edges as references.
Keep the parent, selected node or destination visible while its context changes.
Preserve monochrome themes, type, verified copy and supplied artwork.

| Purpose       | Timing      | Pattern                                                                                    |
| ------------- | ----------- | ------------------------------------------------------------------------------------------ |
| Feedback      | 120–180 ms  | Apply focus and pressed state immediately. Use --motion-feedback for supporting movement.  |
| Selection     | 250–400 ms  | Move one indicator from its current position. Retain shared paths.                         |
| Layout        | 350–500 ms  | Use --motion-layout and --motion-out for native disclosure sizing.                         |
| Entrance      | 450–750 ms  | Group related items on one timeline, with 35–60 ms offsets and a bounded total stagger.    |
| Visualization | 800–1500 ms | Assemble layers, draw outbound traces, activate destinations and return the response once. |

## Ownership

- Use scoped GSAP timelines for linked geometry and SVG signals. Kill obsolete traces and disconnect observers on cleanup. Pause playback when hidden. Let manual input interrupt destination scrolling.
- Give each transform a single owner. Use CSS for reversible local feedback, Motion for existing layout transitions and native details for disclosure. Reserve Flip for geometry changes that cannot follow document flow. Keep headline line spans intact for accessible reading and responsive wrapping.
- Keep server content readable. Match pre-paint styles to the timeline start and settle late hydration immediately. Preserve final numeric labels for assistive technology. Keep streaming text outside topic transitions.
- Use compact horizontal movement on phones, wrap labels and retain touch targets. Check 320, 375 and 430 px alongside desktop. Keep mobile hero height intrinsic.
- With reduced motion, show the destination immediately and retain selection borders, focus rings and native controls. Avoid recurring decoration, scroll locks and extra spacing for motion.

## Homepage hero

- Preserve the published headline, identity, introduction, actions, layout and typography. Render them at full opacity in their final position from the first paint; no masked text, staggered text, hydration-time movement or scroll-driven hero displacement.
- Keep all engineering stack layers stationary and readable. Animate only the SVG connections in a single coordinated forward/return sequence (approximately two seconds); never overlap competing layer transforms. Start when visible, pause when offscreen or hidden, and restart cleanly on explicit replay or layer selection. Keep selection feedback immediate and respect reduced motion.

## Homepage heading hierarchy

- Primary headings: Engineering journey and Selected work (28–30 px desktop, 24–26 px mobile).
- Secondary headings: Systems atlas, GitHub and LeetCode (22–24 px desktop, 18–20 px mobile).
- Supporting headings: Credentials and Elsewhere (14–16 px).
- Keep About and Core technologies headings available to assistive technology without rendering extra visible headings. Keep Code and practice as a semantic group without a separate visible title.
- Preserve the existing font family, theme, content, component layouts and navigation anchors. Do not add decorative subtitles, numbering or dividers.

## Project artwork

- Keep one shared local project artwork mapping for Work, Atlas, Journey and Ask Rizin. Both ASAP projects use the existing CareerLink logo; both KSEB projects use the complete supplied wordmark.
- Retain the supplied SmotPro, Medcity, SRV and KIAL marks, without tracing or replacing them. Preserve brand colours and aspect ratios using contain sizing. Reserve wider space for the KSEB wordmark and use neutral backing only where necessary for contrast.

## Scroll choreography

- Lenis smooths desktop wheel scrolling only; touch, reduced motion and nested scroll areas remain native. Share the existing GSAP ticker and update ScrollTrigger from Lenis; destroy both subscriptions on teardown.
- Keep the hero and initially visible content fully readable. Reveal below-fold groups individually when their top enters the lower viewport (88%); use a 580ms ease-out with up to 200ms total stagger and 18px travel. Keep Journey and Atlas geometry stationary and let their own traces and selections animate.
- Keep all content server-rendered for indexing and accessibility. Reveal focused destinations immediately, avoid replaying first-entry motion, and preserve natural scroll and navigation.
- Separate major sections with deliberate breathing room without adding artificial filler, dividers or full-screen empty sections.
- Ask Rizin retains a compact visible label beside the personal logo, with a short bounded attention pulse and no perpetual animation.
