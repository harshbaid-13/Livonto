"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import BookVisit from "../components/BookVisit";
import { apiService } from "auth/services/apiService";
import { useSearchParams } from "next/navigation";
import SearchPropertyBar from "../components/SearchPropertyBar";
import { Loader } from "ui";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useKeenSlider } from "keen-slider/react";
import RoomMediaCarousel from "./MediaCarousel";
import { useAuthStore } from "auth/store/authStore";

export default function SearchResults() {
  const searchParams = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 6;
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [properties, setProperties] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("AVAILABLE");
  const [commonAmenities, setCommonAmenities] = useState([]);
  const [commonRules, setCommonRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  // const currentCards = properties.slice(indexOfFirstCard, indexOfLastCard);
  const router = useRouter();
  const { user } = useAuthStore();
  const isComplete = user?.isComplete;

  const paginate = (pageNumber) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", pageNumber);
    router.push(`/search-results?${params.toString()}`);
    setCurrentPage(pageNumber);
  };

  const ref = useRef(null);

  const [sliderRef, instanceRef] = useKeenSlider({
    loop: true,
  });

  const goPrev = (e) => {
    e.stopPropagation(); // prevent <Link> click
    instanceRef.current?.prev();
  };

  const goNext = (e) => {
    e.stopPropagation(); // prevent <Link> click
    instanceRef.current?.next();
  };

  useEffect(() => {
    const pageParam = searchParams.get("page");
    if (pageParam) {
      setCurrentPage(parseInt(pageParam));
    }
  }, []);


  useEffect(() => {
    setLoading(true);
    const fetchAmenitiesAndRules = async () => {
      try {
        const responseAmenities = await apiService({
          url: "/amenity-house-rule/amenities",
          method: "GET",
        });

        if (responseAmenities.error) {
          console.error("Error fetching properties:", responseAmenities.error);
          return;
        }

        setCommonAmenities(responseAmenities?.data?.data || []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching properties:", error);
      }
    };

    fetchAmenitiesAndRules();
  }, []);
  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const params = {
          page: currentPage,
          limit: cardsPerPage,
          status: searchParams.get("availability"),
          address: searchParams.get("address"),
          availableFor: searchParams.get("availableFor"),
          city: searchParams.get("city"),
          preferredTenants: searchParams.get("preferredTenants"),
          occupancyType: searchParams.get("occupancyType"),
          minRent: searchParams.get("minRent"),
          maxRent: searchParams.get("maxRent"),
          search: searchParams.get("search"),
          foodAvailability: searchParams.get("foodAvailability"),
          amenityIds: searchParams.getAll("amenityIds"),
        };
        console.log(params);

        if (params.city == null) router.push(`/#stats-section`);
        const { data } = await apiService({
          url: "/property/all",
          method: "GET",
          params,
        });
        setProperties(data?.data?.properties || []);
        setAmenities(data?.data?.amenities || []);
        setTotalResults(data?.data?.pagination.total || 0);
        setTotalPages(
          Math.ceil((data?.data?.pagination.total || 0) / cardsPerPage)
        );

        if (data?.data?.properties.length === 0) paginate(1)
      } catch (error) {
        console.error("Error fetching properties:", error);
      } finally {
        ref.current?.scrollIntoView({
          behavior: "smooth",
        });
        setLoading(false);
      }
    };

    fetchProperties();
  }, [searchParams, currentPage]);

  const handleBookVisit = (id) => {
    setIsModalOpen(true);
    setSelectedPropertyId(id);
  };

  const handleSearch = (query) => {
    window.location.href = `/search-results?${query}`;
  };

  const handleBookNow = (propertyId) => {
    if (!user) {
      // Not signed in, redirect to sign in
      const callbackUrl = window.location.pathname + window.location.search;
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
      return;
    }
    if (!isComplete) {
      // Profile incomplete, redirect to profile
      window.location.href = "/my-profile";
      return;
    }
    // All good, go to booking page
    router.push(`/booking/${propertyId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#1a1325] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Search Results
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          {totalResults} matches found
        </p>
        <SearchPropertyBar
          showAmenities={true}
          showAvailability={true}
          showFoodPreferences={true}
          onSearch={handleSearch}
          defaultCity={searchParams.get("city") || ""}
          defaultAddress={searchParams.get("address") || ""}
          defaultAvailableFor={searchParams.get("availableFor") || ""}
          defaultPreferredTenants={searchParams.get("preferredTenants") || ""}
          defaultOccupancyType={searchParams.get("occupancyType") || ""}
          defaultMinRent={searchParams.get("minRent") || ""}
          defaultMaxRent={searchParams.get("maxRent") || ""}
          defaultLocality={searchParams.get("locality") || ""}
          defaultAmenities={searchParams.getAll("amenityIds") || []}
          defaultAvailability={searchParams.get("availability") || ""}
          defaultFoodPreferences={searchParams.get("foodPreferences") || ""}
        />

        {/* Grid of Cards */}
        <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 my-8">
          {properties.map((property, index) => (
            <div
              key={property._id || index}
              className="bg-white dark:bg-[#3e2c5f] rounded-lg overflow-hidden shadow-lg transition-transform"
            >
              <div className="relative h-[230px] w-full">
                  <RoomMediaCarousel property={property} Wrapper={({children}) => (
                    <Link href={`/search-results/${property?.id}`} className="block">
                      {children}
                    </Link>
                  )}/>
                {/* <button
                  onClick={(e) => {
                    const svg = e.currentTarget.querySelector("svg");
                    if (svg.getAttribute("fill") === "none") {
                      svg.setAttribute("fill", "currentColor");
                    } else {
                      svg.setAttribute("fill", "none");
                    }
                  }}
                  className="absolute top-2 right-2 p-2 bg-white/80 hover:bg-white rounded-full shadow-lg transition-all duration-200 hover:scale-110 active:scale-95"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-red-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </button> */}
              </div>
              <div className="p-6">
              <Link href={`/search-results/${property?.id}`}>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {property.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4 h-16">
                  {property.description
                    ? property.description.slice(0, 100) + "..."
                    : "No Description Available"}
                </p>
                </Link>
                <div className="flex gap-3 w-full">
                  <button
                    onClick={() => handleBookNow(property?.id)}
                    className="flex-1 text-center px-6 py-2 bg-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] transition-colors"
                  >
                    Book Now
                  </button>
                  <button
                    onClick={() => handleBookVisit(property?.id)}
                    className="flex-1 px-6 py-2 bg-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] transition-colors"
                  >
                    Book a Visit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination - Only show if more than 1 page */}
        {totalPages > 1 && (
          <div className="flex justify-center space-x-2">
            {/* Previous arrow */}
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-4 py-2 ${currentPage === 1
                ? "text-gray-400 cursor-not-allowed"
                : "text-gray-700 dark:text-gray-300 hover:text-[#4a1d7a]"
                } transition-colors`}
            >
              ←
            </button>

            {Array.from({ length: totalPages }).map((_, index) => {
              // Show first page, last page, current page and pages around current page
              if (
                index === 0 ||
                index === totalPages - 1 ||
                (index >= currentPage - 2 && index <= currentPage) ||
                (index <= currentPage + 2 && index >= currentPage)
              ) {
                return (
                  <button
                    key={index}
                    onClick={() => paginate(index + 1)}
                    className={`px-4 py-2 rounded-md ${currentPage === index + 1
                      ? "bg-[#5F259F] text-white"
                      : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                      } hover:bg-[#4a1d7a] hover:text-white transition-colors`}
                  >
                    {index + 1}
                  </button>
                );
              } else if (
                index === currentPage - 3 ||
                index === currentPage + 3
              ) {
                return (
                  <span key={index} className="px-2">
                    ...
                  </span>
                );
              }
              return null;
            })}

            {/* Next arrow */}
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 ${currentPage === totalPages
                ? "text-gray-400 cursor-not-allowed"
                : "text-gray-700 dark:text-gray-300 hover:text-[#4a1d7a]"
                } transition-colors`}
            >
              →
            </button>
          </div>
        )}
      </div>
      {isModalOpen && (
        <BookVisit
          onClose={() => setIsModalOpen(false)}
          propertyId={selectedPropertyId}
        />
      )}
    </div>
  );
}
