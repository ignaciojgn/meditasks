import { LIGHT_STYLE, postLight } from "../../lib/deadline.js";

export function LightBadge({ post, now }) {
  const s = LIGHT_STYLE[postLight(post, now)];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.chip}`}>
      <span className={`size-2 rounded-full ${s.dot}`} />{s.label}
    </span>
  );
}