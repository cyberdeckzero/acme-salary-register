import Link from "next/link";
export default function NotFound() {
  return (
    <section>
      <h1>Employee not found</h1>
      <Link href="/">Return to directory</Link>
    </section>
  );
}
