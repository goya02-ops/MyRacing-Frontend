export function DecorativeBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-[#050608]"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#050608] via-[#0B0C10] to-[#141416]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_22%_28%,rgba(218,210,200,0.12),transparent_52%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_76%_62%,rgba(246,187,32,0.13),transparent_48%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/50" />
    </div>
  );
}
