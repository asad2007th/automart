"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="container-page py-12">
      <h1 className="text-3xl font-black">This page could not load</h1>
      <p className="my-4">Please try again in a moment.</p>
      <button className="primary-button" onClick={reset}>Try again</button>
    </section>
  );
}
