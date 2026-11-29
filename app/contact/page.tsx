
import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import ContactForm from "@/components/ContactForm";
import { cars } from "@/data/cars";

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
  const car = cars.find((item) => item.id === carId);
  const enquiry = car ? `I'm interested in the ${car.year} ${car.make} ${car.model}. ` : "";

  return (
    <section className="container-page py-12">
      <SectionTitle
        eyebrow="GET IN TOUCH"
        title="Contact AutoMart"
        description="Have a question? Send us a message using the form below."
      />

      <div className="mx-auto max-w-2xl">
        <ContactForm key={car?.id ?? "contact"} initialMessage={enquiry} />
      </div>
    </section>
  );
}
