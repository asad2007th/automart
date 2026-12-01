
import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn how to browse used cars, save favourites and contact AutoMart about a listing.",
};

export default function AboutPage() {
  return (
    <section className="container-page py-12">
      <SectionTitle
        eyebrow="ABOUT AUTOMART"
        title="A simpler way to explore used cars"
        description="AutoMart is a student-built, full-stack used-car marketplace for Pakistan."
      />

      <div className="card p-7 md:p-10">
        <h2 className="text-2xl font-bold">Our project</h2>
        <p className="mt-4 leading-8 text-slate-600">
          AutoMart brings used-car listings, customer enquiries and seller
          requests together. The catalogue is backed by MongoDB, and signed-in
          customers can find their saved cars and enquiries in their account.
        </p>

        <h2 className="mt-8 text-2xl font-bold">Our features</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-slate-600">
          <li>Search, filter and sort listings, then open a car to see its details.</li>
          <li>Create an account to save favourites and track your car enquiries.</li>
          <li>Send a contact message or request that the team list your car.</li>
          <li>Administrators manage listings, review submissions and update enquiry statuses.</li>
        </ul>

        <p className="mt-8 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
          Built for CS4032 Web Programming at FAST National University,
          Islamabad. Buyers and sellers arrange any transaction separately.
        </p>
      </div>
    </section>
  );
}
