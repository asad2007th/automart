import Image from "next/image";
import type { Car } from "@/data/cars";

export default function ListingPhoto({
  car,
  sizes,
}: {
  car: Car;
  sizes: string;
}) {
  if (!car.image) {
    return (
      <div className="absolute inset-0 grid place-items-center text-sm text-slate-600">
        No listing photo
      </div>
    );
  }

  return (
    <>
      <Image
        src={car.image}
        alt={car.illustrativeImage ? "" : `${car.make} ${car.model}`}
        fill
        sizes={sizes}
        className="object-cover"
      />
      {car.illustrativeImage && (
        <span className="absolute bottom-3 left-3 rounded bg-slate-950/80 px-2 py-1 text-xs text-white">
          Illustrative photo
        </span>
      )}
    </>
  );
}
