/** Soft rose droplet burst for add-to-cart feedback. */
export function CartBurst() {
  return (
    <span className="ds-burst" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="ds-burst__dot" />
      ))}
    </span>
  );
}
