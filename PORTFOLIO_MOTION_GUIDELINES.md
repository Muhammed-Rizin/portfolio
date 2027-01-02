# Portfolio motion

Use Journey's moving chapter marker and Atlas's persistent edges as references.
Keep the parent, selected node or destination visible while its context changes.
Preserve monochrome themes, type, verified copy and supplied artwork.

| Purpose | Timing | Pattern |
| --- | --- | --- |
| Feedback | 120–180 ms | Apply focus and pressed state immediately. Use --motion-feedback for supporting movement. |
| Selection | 250–400 ms | Move one indicator from its current position. Retain shared paths. |
| Layout | 350–500 ms | Use --motion-layout and --motion-out for native disclosure sizing. |
| Entrance | 450–750 ms | Group related items on one timeline, with 35–60 ms offsets and a bounded total stagger. |
| Visualization | 800–1500 ms | Assemble layers, draw outbound traces, activate destinations and return the response once. |

## Ownership

- Use scoped GSAP timelines for linked geometry and SVG signals. Kill obsolete traces and disconnect observers on cleanup. Pause playback when hidden. Let manual input interrupt destination scrolling.
- Give each transform a single owner. Use CSS for reversible local feedback, Motion for existing layout transitions and native details for disclosure. Reserve Flip for geometry changes that cannot follow document flow. Keep headline line spans intact for accessible reading and responsive wrapping.
- Keep server content readable. Match pre-paint styles to the timeline start and settle late hydration immediately. Preserve final numeric labels for assistive technology. Keep streaming text outside topic transitions.
- Use compact horizontal movement on phones, wrap labels and retain touch targets. Check 320, 375 and 430 px alongside desktop. Keep mobile hero height intrinsic.
- With reduced motion, show the destination immediately and retain selection borders, focus rings and native controls. Avoid recurring decoration, scroll locks and extra spacing for motion.
