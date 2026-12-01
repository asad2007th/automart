
"use client";

import { useMemo, useState } from "react";
import type { Car } from "@/data/cars";
import CarCard from "@/components/CarCard";

interface CarBrowserProps {
  cars: (Car & { categoryId: string | null })[];
  categories: { id: string; name: string }[];
}

export default function CarBrowser({ cars, categories }: CarBrowserProps) {
  const [search, setSearch] = useState("");
  const [make, setMake] = useState("All");
  // Store each filter separately so the user can combine them.
  const [year, setYear] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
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
        (!category || car.categoryId === category) &&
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
  }, [cars, search, make, year, maxPrice, sort, category]);

  const pageSize = 9;
  const pageCount = Math.ceil(filteredCars.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const visibleCars = filteredCars.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <div className="mb-8 grid gap-4 rounded-2xl border bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div>
          <label className="label" htmlFor="car-search">Search cars</label>
          <input
            id="car-search"
            className="field"
            placeholder="Search make, model or city..."
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          />
        </div>

        <div>
          <label className="label" htmlFor="car-make">Car company</label>
          <select
            id="car-make"
            className="field"
            value={make}
            onChange={(event) => { setMake(event.target.value); setPage(1); }}
          >
            {makes.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        {/* Offer the years in the data and common price caps. */}
        <div>
          <label className="label" htmlFor="car-year-filter">Year</label>
          <select id="car-year-filter" className="field" value={year} onChange={(event) => { setYear(event.target.value); setPage(1); }}>
            <option value="">Any year</option>
            {years.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="car-price-filter">Maximum price</label>
          <select id="car-price-filter" className="field" value={maxPrice} onChange={(event) => { setMaxPrice(event.target.value); setPage(1); }}>
            <option value="">Any price</option>
            {priceLimits.map((limit) => (
              <option key={limit} value={limit}>PKR {limit / 100000} lac</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="car-category">Category</label>
          <select id="car-category" className="field" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
            <option value="">Any category</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="car-sort">Sort by</label>
          <select
            id="car-sort"
            className="field"
            value={sort}
            onChange={(event) => { setSort(event.target.value); setPage(1); }}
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
          {visibleCars.map((car) => (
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
              setCategory("");
              setPage(1);
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {pageCount > 1 && (
        <nav aria-label="Car pages" className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <button className="secondary-button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
          <span>Page {currentPage} of {pageCount}</span>
          <button className="secondary-button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</button>
        </nav>
      )}
    </div>
  );
}
