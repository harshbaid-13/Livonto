"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import SearchPropertyBar from "./components/SearchPropertyBar";
export default function Home() {
  const [city, setCity] = useState("");
  const [locality, setLocality] = useState("");
  const [availableFor, setAvailableFor] = useState("");
  const [preferredTenants, setPreferredTenants] = useState("");
  const [occupancyType, setOccupancyType] = useState("");
  const [minRent, setMinRent] = useState(null);
  const [maxRent, setMaxRent] = useState(null);

  const query = new URLSearchParams();

  if (city.length > 0) query.set("city", city);
  if (locality.length > 0) query.set("locality", locality);
  if (availableFor.length > 0) query.set("availableFor", availableFor);
  if (preferredTenants.length > 0)
    query.set("preferredTenants", preferredTenants);
  if (occupancyType.length > 0) query.set("occupancyType", occupancyType);
  if (minRent) query.set("minRent", minRent);
  if (maxRent) query.set("maxRent", maxRent);

  const router = useRouter();
  const handleSearch = (query) => {
    router.push(`/search-results?${query}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-black dark:to-gray-900">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-32">
        {/* Hero Section */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
          <div className="lg:w-1/2 space-y-8">
            <h2 className="text-7xl font-bold text-gray-900 dark:text-white leading-tight">
              Find Your
              <br />
              <span className="text-gray-600 dark:text-gray-400">Perfect</span>
              <br />
              <span className="bg-gradient-to-r from-[#5F259F] to-blue-500 text-transparent bg-clip-text">
                PG Home
              </span>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-xl leading-relaxed">
              Discover comfortable and affordable PG accommodations across
              multiple cities. Your ideal home away from home is just a click
              away.
            </p>
            <Link
              className="inline-block px-8 py-4 rounded-md text-white bg-[#5F259F] hover:bg-[#4a1d7a] font-medium text-lg transition-all duration-300 hover:shadow-xl hover:shadow-[#5F259F]/30 transform hover:-translate-y-1"
              href="#stats-section"
            >
              Find PG
            </Link>
          </div>

          <div className="hidden lg:block lg:w-1/2">
            <div className="relative h-[500px] w-full">
              <div className="absolute right-20 top-0 w-64 h-64 bg-white dark:bg-white/90 rounded-2xl shadow-2xl transform rotate-12 transition-transform hover:rotate-6 duration-500"></div>
              <div className="absolute right-10 top-12 w-64 h-64 bg-blue-500/90 rounded-2xl shadow-2xl transform rotate-24 transition-transform hover:rotate-18 duration-500"></div>
              <div className="absolute right-0 top-24 w-64 h-64 bg-[#5F259F]/90 rounded-2xl shadow-2xl transform rotate-36 transition-transform hover:rotate-30 duration-500"></div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div id="stats-section" className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
              Find Your Perfect PG Accommodation
            </h2>
            {/* <div className="flex justify-center gap-16 text-gray-600 dark:text-gray-400">
              <div>
                <span className="block text-2xl font-bold text-gray-900 dark:text-white">
                  10,000+
                </span>
                <span>PG's Listed</span>
              </div>
              <div>
                <span className="block text-2xl font-bold text-gray-900 dark:text-white">
                  5,000+
                </span>
                <span>Happy Users</span>
              </div>
              <div>
                <span className="block text-2xl font-bold text-gray-900 dark:text-white">
                  15+
                </span>
                <span>Cities</span>
              </div>
            </div> */}
          </div>

          <SearchPropertyBar onSearch={handleSearch} />

          {/* Property Types Section */}
          {/* <div className="text-center space-y-8 mt-28">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-12 text-center">
              Property Types
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="group relative bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex flex-col items-center space-y-4">
                  <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                    <svg
                      className="w-8 h-8 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 10h11M9 21V3m4 18V3m-8 4h6"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-3">
                    Urban Stay
                  </h3>
                </div>
              </div>

              <div className="group relative bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex flex-col items-center space-y-4">
                  <div className="p-4 bg-yellow-100 dark:bg-yellow-900/30 rounded-full">
                    <svg
                      className="w-8 h-8 text-yellow-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 14l-4-4h8l-4 4zm0 0v6m-4 0h8"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-3">
                    Student Haven
                  </h3>
                </div>
              </div>

              <div className="group relative bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex flex-col items-center space-y-4">
                  <div className="p-4 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                    <svg
                      className="w-8 h-8 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 9V7a2 2 0 012-2h14a2 2 0 012 2v2m-6 6h6m-6-4h6m-6 8h6m-6-4h6m-6-4h6M9 21V3m0 18h6"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-3">
                    Single Room
                  </h3>
                </div>
              </div>

              <div className="group relative bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex flex-col items-center space-y-4">
                  <div className="p-4 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                    <svg
                      className="w-8 h-8 text-orange-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 14l-4-4h8l-4 4zm0 0v6m-4 0h8m6-4h-6m0-4h6m-6 8h6"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-3">
                    Sharing Accommodation
                  </h3>
                </div>
              </div>
            </div>
          </div> */}

          {/* Features Section */}
          {/* <div className="mt-28">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-12 text-center">
              Why Choose Us
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
              <div className="flex flex-col items-center text-center p-8 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 mb-6">
                  <svg
                    className="w-6 h-6 text-blue-600 dark:text-blue-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-3">
                  Verified PGs
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  We check every PG's permit for safety and validity
                </p>
              </div>

              <div className="flex flex-col items-center text-center p-8 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900 mb-6">
                  <svg
                    className="w-6 h-6 text-green-600 dark:text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-3">
                  Best Prices
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Transparent pricing with no hidden charges
                </p>
              </div>

              <div className="flex flex-col items-center text-center p-8 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900 mb-6">
                  <svg
                    className="w-6 h-6 text-purple-600 dark:text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-3">
                  Community Support
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Join our vibrant community of PG residents
                </p>
              </div>

              <div className="flex flex-col items-center text-center p-8 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900 mb-6">
                  <svg
                    className="w-6 h-6 text-yellow-600 dark:text-yellow-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-3">
                  Quick Response
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Get instant support for all your queries
                </p>
              </div>
            </div>
          </div> */}
        </div>
      </main>
    </div>
  );
}
