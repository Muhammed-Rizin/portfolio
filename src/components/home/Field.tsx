// Sample the warped ring once. SVG strokes handle playback at any resolution.
function ring(index: number) {
  const points = [];
  for (let step = 0; step <= 72; step++) {
    const angle = (step * Math.PI) / 36;
    const cross = index % 2 === 1;
    const u = cross ? (index * Math.PI) / 24 : angle;
    const v = cross ? angle : (index * Math.PI) / 24 + u * 0.52;
    const tube = 31 + 7.5 * Math.sin(3 * u);
    const radius = 74 + tube * Math.cos(v);
    const x = radius * Math.cos(u + 0.55);
    const y = radius * Math.sin(u + 0.55) * 0.814 - tube * Math.sin(v) * 0.581;
    points.push(x.toFixed(1) + "," + y.toFixed(1));
  }
  return "M" + points.join(" L");
}
const rings = Array.from({ length: 48 }, (_, i) => ring(i));
export function Field() {
  return (
    <svg className="field" viewBox="-145 -145 290 290" aria-hidden="true">
      {rings.map((d, i) => (
        <path
          key={i}
          pathLength="1"
          d={d}
          style={{ animationDelay: Math.min(i * 40, 180) + "ms" }}
        />
      ))}
    </svg>
  );
}
