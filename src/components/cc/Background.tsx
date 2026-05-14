export function Background() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-background">
      <div className="blob animate-float-slow" style={{ background: "var(--coral)", width: 380, height: 380, top: -80, left: -80 }} />
      <div className="blob animate-float-slower" style={{ background: "var(--sky)", width: 420, height: 420, top: 200, right: -120 }} />
      <div className="blob animate-float-slow" style={{ background: "var(--mint)", width: 340, height: 340, bottom: -100, left: "30%" }} />
      <div className="blob animate-float-slower" style={{ background: "var(--lavender)", width: 300, height: 300, top: "40%", left: "10%" }} />
      <div className="blob animate-float-slow" style={{ background: "var(--sun)", width: 260, height: 260, bottom: 40, right: "15%" }} />
    </div>
  );
}