/**
 * Infinite horizontal ticker.
 *
 * The track holds two identical copies of the content and translates by
 * exactly -50%, so the loop point lands on a pixel-identical frame and there is
 * no visible jump.
 */
export default function Marquee({
  items = [],
  className = "",
  itemClassName = "",
  separator = "✳",
  duration = 38,
}) {
  const track = [...items, ...items];

  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      <div
        className="flex w-max animate-marquee items-center will-change-transform hover:[animation-play-state:paused]"
        style={{ animationDuration: `${duration}s` }}
      >
        {track.map((item, index) => (
          <span key={`${item}-${index}`} className={`flex items-center ${itemClassName}`}>
            {item}
            <span className="px-[0.7em] opacity-40">{separator}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
