import type { ReactNode } from "react";
import Link from "next/link";
import { BookOpen, FlaskConical } from "lucide-react";
import "@fontsource-variable/source-serif-4/wght.css";
import "./style.css";

export const metadata = {
  title: "ACME · Salary register",
  description: "Annual base pay across the ACME workforce",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip">
          Skip to content
        </a>
        <header className="masthead">
          <div className="bar">
            <Link className="brand" href="/">
              <BookOpen size={24} aria-hidden="true" /> ACME
              <span className="brand-context">People operations</span>
            </Link>
            <span className="badge">
              <FlaskConical size={14} aria-hidden="true" />
              Synthetic HR sandbox
            </span>
          </div>
        </header>
        <main id="main-content">{children}</main>
        <footer>
          ACME People Operations · Assessment workspace · Fictional employee
          data only
        </footer>
      </body>
    </html>
  );
}
