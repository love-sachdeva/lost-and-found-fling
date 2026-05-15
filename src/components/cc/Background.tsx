export function Background() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-background">
      <div className="absolute inset-0 campus-mesh" />
      <div className="absolute inset-0 campus-grid opacity-40" />
    </div>
  );
}
