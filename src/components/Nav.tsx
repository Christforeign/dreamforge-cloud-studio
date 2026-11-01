import { Link } from "@tanstack/react-router";
import { Cloud } from "lucide-react";

const links = [
  { to: "/", label: "Accueil" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/studio", label: "AI Studio" },
] as const;

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <span className="grid size-7 place-items-center rounded-md bg-gradient-brand shadow-glow">
            <Cloud className="size-4 text-primary-foreground" />
          </span>
          Christfare
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              className="rounded-md px-3 py-1.5 text-muted-foreground transition hover:text-foreground"
              activeProps={{ className: "bg-secondary !text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Progress({ value }: { value: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div className="h-full bg-gradient-brand transition-all duration-300" style={{ width: `${value}%` }} />
    </div>
  );
}
