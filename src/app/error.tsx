"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <h1 className="text-2xl font-medium text-ink">Something went wrong</h1>
        <button type="button" onClick={reset} className="btn-dark mt-8 inline-flex">Try again</button>
      </div>
    </div>
  );
}
