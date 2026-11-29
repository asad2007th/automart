
"use client";

import { useMemo, useState } from "react";
import type { Car } from "@/data/cars";
import CarCard from "@/components/CarCard";

interface CarBrowserProps {
  cars: Car[];
}

export default function CarBrowser({ cars }: CarBrowserProps) {
  const [search, setSearch] = useState("");
  const [make, setMake] = useState("All");
  // Store each filter separately so the user can combine them.
  const [year, setYear] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  const makes = ["All", ...Array.from(new Set(cars.map((car) => car.make)))];
  const years = Array.from(new Set(cars.map((car) => car.year))).sort((a, b) => b - a);
  const priceLimits = [3000000, 5000000, 8000000, 12000000];

  const filteredCars = useMemo(() => {
    let result = cars.filter((car) => {
      const searchText =
        `${car.make} ${car.model} ${car.location}`.toLowerCase();

      return (
        searchText.includes(search.trim().toLowerCase()) &&
        (make === "All" || car.make === make) &&
        (year === "" || car.year === Number(year)) &&
        (maxPrice === "" || car.price <= Number(maxPrice))
      );
    });

    if (sort === "newest") {
      result = [...result].sort((a, b) => b.year - a.year);
    } else if (sort === "low") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    return result;
  }, [cars, search, make, year, maxPrice, sort]);

  return (
    <div>
      <div className="mb-8 grid gap-4 rounded-2xl border bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="label" htmlFor="car-search">Search cars</label>
          <input
            id="car-search"
            className="field"
            placeholder="Search make, model or city..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="car-make">Car company</label>
          <select
            id="car-make"
            className="field"
            value={make}
            onChange={(event) => setMake(event.target.value)}
          >
            {makes.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        {/* Offer the years in the data and common price caps. */}
        <div>
          <label className="label" htmlFor="car-year-filter">Year</label>
          <select id="car-year-filter" className="field" value={year} onChange={(event) => setYear(event.target.value)}>
            <option value="">Any year</option>
            {years.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="car-price-filter">Maximum price</label>
          <select id="car-price-filter" className="field" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)}>
            <option value="">Any price</option>
            {priceLimits.map((limit) => (
              <option key={limit} value={limit}>PKR {limit / 100000} lac</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="car-sort">Sort by</label>
          <select
            id="car-sort"
            className="field"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>
      </div>

      <p className="mb-5 text-sm text-slate-500">
        Showing {filteredCars.length} cars
      </p>

      {filteredCars.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border bg-white p-10 text-center">
          <h2 className="text-xl font-bold">No cars found</h2>
          <p className="mt-2 text-slate-500">
            Try another search or select a different company.
          </p>
          <button
            className="primary-button mt-5"
            onClick={() => {
              setSearch("");
              setMake("All");
              setYear("");
              setMaxPrice("");
              setSort("newest");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
