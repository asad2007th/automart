
import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import ContactForm from "@/components/ContactForm";
import Link from "next/link";
import { currentUser } from "@/lib/session";
import EnquiryForm from "@/components/EnquiryForm";
import { findCar } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact the AutoMart team.",
};

interface ContactPageProps {
  searchParams: Promise<{ car?: string | string[] }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  // Look up the car ID so the enquiry starts with the right model.
  const { car: carId } = await searchParams;
  const car = typeof carId === "string" ? await findCar(carId) : null;
  const user = await currentUser();
  const enquiry = car ? `I'm interested in the ${car.year} ${car.make} ${car.model}. ` : "";

  return (
    <section className="container-page py-12">
      <SectionTitle
        eyebrow="GET IN TOUCH"
        title="Contact AutoMart"
        description="Have a question? Send us a message using the form below."
      />

      <div className="mx-auto max-w-2xl">
        {car ? user ? <EnquiryForm carId={car.id} initialMessage={enquiry} /> : (
          <Link className="primary-button" href={`/login?callbackUrl=${encodeURIComponent(`/contact?car=${car.id}`)}`}>Sign in to enquire</Link>
        ) : typeof carId === "string" ? (
          <p>This listing could not be found. <Link className="text-red-700 underline" href="/cars">Browse cars</Link>.</p>
        ) : user ? <ContactForm /> : <Link className="primary-button" href="/login?callbackUrl=%2Fcontact">Sign in to send a message</Link>}
      </div>
    </section>
  );
}
