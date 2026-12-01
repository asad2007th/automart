
import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import { requireUser } from "@/lib/session";
import SellCarForm from "@/components/SellCarForm";

export const metadata: Metadata = {
  title: "Sell Your Car",
  description: "Send a used car listing request to AutoMart.",
};

export default async function SellCarPage() {
  await requireUser("/sell-car");
  return (
    <section className="container-page py-12">
      <SectionTitle
        eyebrow="SELL WITH AUTOMART"
        title="List your car"
        description="Send your car details to the AutoMart team for review."
      />

      <div className="mx-auto max-w-2xl">
        <SellCarForm />
      </div>
    </section>
  );
}
