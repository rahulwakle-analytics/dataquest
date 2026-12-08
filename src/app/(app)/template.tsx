// Re-mounts on every navigation inside the app shell, giving each page a short,
// subtle entrance. The animation is disabled under prefers-reduced-motion (globals.css).
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-page">{children}</div>;
}
