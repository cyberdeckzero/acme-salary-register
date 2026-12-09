import type { ReactNode } from "react";
import Link from "next/link";
import "./style.css";

export const metadata = {
  title: "ACME · Salary register",
  description: "Annual base pay across the ACME workforce",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <div className="bar">
            <Link className="brand" href="/">
              ACME<span> / </span>People operations
            </Link>
            <span className="badge">Synthetic HR sandbox</span>
          </div>
        </header>
        <main>{children}</main>
        <footer>
          ACME People Operations · Assessment workspace · Fictional employee
          data only
        </footer>
      </body>
    </html>
  );
}
