"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1>Unable to load this record</h1>
      <p>
        If you just saved a change, check the salary history before trying
        again.
      </p>
      <button onClick={reset}>Try again</button>
    </section>
  );
}
