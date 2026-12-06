import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="font-serif text-6xl text-mocha">404</p>
        <h1 className="mt-3 text-2xl font-medium text-ink">This page could not be found</h1>
        <Link href="/home" className="btn-dark mt-8 inline-flex">Back to home</Link>
      </div>
    </div>
  );
}
