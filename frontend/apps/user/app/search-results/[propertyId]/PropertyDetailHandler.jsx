"use client";

import "keen-slider/keen-slider.min.css";
import { useKeenSlider } from "keen-slider/react";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Rating from "@mui/material/Rating";
import BookVisit from "../../components/BookVisit";
import { useParams } from "next/navigation";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  DeleteIcon,
  LucideDelete,
  Share2,
} from "lucide-react";
import { apiService } from "auth/services/apiService";
import { toast } from "react-hot-toast";
import { Loader } from "ui";
import { useAuthStore } from "auth/store/authStore";
import RoomMediaCarousel from "../MediaCarousel";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LocationMap from "@/components/LocationMap";
export default function PropertyDetails() {
  const { propertyId } = useParams();
  const router = useRouter();
  // New state to hold property data
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [sliderRef, instanceRef] = useKeenSlider({
    initial: selectedImage,
    mode: "snap",
    slideChanged(slider) {
      setSelectedImage(slider.track.details.rel);
    },
  });

  // Add these new states
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState({
    avgRating: 0,
    totalRatings: 0,
    ratingFrequency: {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    },
  });
  const { user } = useAuthStore();
  const isComplete = user?.isComplete;

  // Add new state variables
  const [amenitiesList, setAmenitiesList] = useState([]);
  const [houseRulesList, setHouseRulesList] = useState([]);

  // Fetch property details from API
  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      try {
        const { data, error } = await apiService({
          url: `/property/detail/user/${propertyId}`,
          method: "GET",
        });
        if (error?.message === "Property not found") {
          router.push("/");
          return;
        }
        if (error) {
          console.error("Error fetching property:", error);
          return;
        }
        // Sort images by order before setting the property
        if (data?.data?.images) {
          data.data.images.sort((a, b) => a.order - b.order);
        }
        setProperty(data?.data || {});
        if (data?.data?.images && data.data.images.length > 0) {
          setSelectedImage(0);
        }
      } catch (error) {
        console.error("Error fetching property:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [propertyId]);

  // Add this new effect to fetch reviews
  const fetchReviews = async () => {
    try {
      const { data, error } = await apiService({
        url: `/review/${propertyId}`,
        method: "GET",
      });

      if (data?.data) {
        setReviews(data.data.reviews);
        setReviewStats(data.data.stats);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast.error("Failed to load reviews");
    }
  };
  useEffect(() => {
    if (propertyId) {
      fetchReviews();
    }
  }, [propertyId]);

  // useEffect(() => {
  //   if (instanceRef.current) {

  //     instanceRef.current.moveToIdx(selectedImage);
  //   }
  // }, [selectedImage]);

  const scrollImg = (newIndex) => {
    console.log(newIndex);
    if (instanceRef.current) {
      instanceRef.current.moveToIdx(selectedImage);
    }
  };

  useEffect(() => {
    const fetchAmenitiesAndRules = async () => {
      try {
        // Fetch amenities
        const amenitiesResponse = await apiService({
          url: "/amenity-house-rule/amenities",
          method: "GET",
        });

        if (amenitiesResponse.data?.data) {
          setAmenitiesList(amenitiesResponse.data.data);
        }

        // Fetch house rules
        const rulesResponse = await apiService({
          url: "/amenity-house-rule/house-rules",
          method: "GET",
        });

        if (rulesResponse.data?.data) {
          setHouseRulesList(rulesResponse.data.data);
        }
      } catch (error) {
        console.error("Error fetching amenities and rules:", error);
      }
    };

    fetchAmenitiesAndRules();
  }, []);

  const handleBookNow = () => {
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

  const handleBookVisit = () => {
    setIsModalOpen(true);
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const { data, error } = await apiService({
        url: `/review/${reviewId}`,
        method: "DELETE",
      });
      if (error) {
        toast.error(error?.message || "Failed to delete review");
      } else {
        toast.success("Review deleted successfully!");
        setReviews(reviews.filter((review) => review.id !== reviewId));
        fetchReviews();
      }
    } catch (error) {
      console.error("Error deleting review:", error);
      toast.error("Failed to delete review. Please try again.");
    }
  };

  // Add this new function
  const handleSubmitReview = async () => {
    if (reviewRating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await apiService({
        url: "/review",
        method: "POST",
        data: {
          propertyId,
          rating: reviewRating,
          review: reviewText,
        },
      });
      console.log(data);
      if (data?.status === "success") {
        // Reset form
        setReviewRating(0);
        setReviewText("");
        toast.success("Review submitted successfully!");
        fetchReviews();
      } else {
        toast.error(error?.message || "Failed to submit review");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleShareProperty = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        toast.success("Link copied to clipboard");
      })
      .catch(() => {
        toast.error("Failed to copy link");
      });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#1a1325] py-8">
      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Loader />
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Property Title and Location */}
          <div className="flex md:flex-row flex-col justify-between items-center mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {property?.name}
                </h1>
                <button
                  onClick={handleShareProperty}
                  className="p-1 rounded-full  dark:hover:bg-gray-800 transition-colors"
                  aria-label="Share property"
                >
                  <Share2 className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">
                {property?.address} {property?.city} {property?.pinCode}
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                {property?.description}
              </p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleBookNow}
                className="px-6 py-2 w-full md:w-48 bg-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] transition-colors"
              >
                Book Now
              </button>
              <button
                onClick={handleBookVisit}
                className="px-6 py-2 w-full md:w-48 bg-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] transition-colors"
              >
                Book a Visit
              </button>
            </div>
          </div>

          {/* Image Gallery */}
          <div className="flex flex-col gap-6 mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Property Images
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-10 gap-8">
              <div></div>
              <div className="col-span-8 relative rounded-xl overflow-hidden">
                {property?.images && property.images.length > 0 ? (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        instanceRef.current?.prev();
                      }}
                      className="absolute left-2 top-1/2 -translate-y-1/2 z-10 dark:text-black bg-white p-2 rounded-full shadow hover:bg-white"
                      aria-label="Previous"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        instanceRef.current?.next();
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 z-10 dark:text-black bg-white p-2 rounded-full shadow hover:bg-white"
                      aria-label="Next"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <div
                      className="keen-slider relative aspect-video w-full border-[#5F259F] rounded-xl overflow-hidden"
                      ref={sliderRef}
                    >
                      {property.images.map((media, index) => (
                        <div
                          className="keen-slider__slide number-slide relative aspect-video w-full rounded-xl overflow-hidden"
                          key={media.id}
                        >
                          {media.type === "VIDEO" ? (
                            <video
                              src={media.url}
                              controls
                              className="w-full h-full object-cover rounded-xl"
                              autoPlay
                              loop
                              muted
                            />
                          ) : (
                            <Image
                              src={media.url}
                              alt={media.title || "Property"}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
                              priority={index === 0}
                              className="object-cover rounded-xl"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="h-[150px] flex items-center justify-center bg-gray-200 rounded-xl">
                    <p className="text-gray-500">Sorry, No media available!</p>
                  </div>
                )}
              </div>
              <div></div>

              {/* <div className="col-span-1 w-full mx-auto">
                <div className="pl-10 md:pl-0 flex md:grid w-full grid-cols-2 gap-x-4 md:gap-y-2 md:gap-x-1 overflow-x-scroll md:overflow-x-hidden md:overflow-y-scroll md:max-h-[500px] no-scrollbar">
                  {property?.images &&
                    property.images.length > 0 &&
                    property.images.map((media, index) => (
                      <div
                        key={media.id}
                        className={`relative h-[72px] aspect-video cursor-pointer rounded-lg group ${selectedImage === index
                          ? "bg-[#5F259F] bg-opacity-80"
                          : "hover:bg-[#5F259F] hover:bg-opacity-80"
                          }`}
                        style={{ aspectRatio: '16/9' }}
                        // onClick={() => {
                        //   scrollImg(index);
                        //   setSelectedImage(index);
                        //   // instanceRef.current?.moveToIdx(index);
                        // }}
                      >
                        {media.type === "VIDEO" ? (
                          <>
                            <Image
                              src={
                                media.url.replace(/\.mp4$/, ".jpg") ||
                                "/video-thumbnail.jpg"
                              }
                              alt={media.title || `Video ${index + 1}`}
                              fill
                              sizes="72px"
                              className="object-cover"
                            />
                            <div
                              className={
                                "absolute inset-0 flex items-center justify-center bg-[#5F259F] group-hover:opacity-80 transition-opacity " +
                                (selectedImage === index
                                  ? " opacity-80"
                                  : " opacity-0")
                              }
                            >
                              <p className="text-white text-sm">
                                {media.title || `Video ${index + 1}`}
                              </p>
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 group-hover:bg-opacity-30 transition-opacity">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-10 w-10 text-white"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            </div>
                          </>
                        ) : (
                          <>
                            <Image
                              src={media.url}
                              alt={media.title || `Property view ${index + 1}`}
                              fill
                              sizes="72px"
                              className="object-cover"
                            />
                            <div
                              className={
                                "absolute inset-0 flex items-center justify-center bg-[#5F259F] group-hover:opacity-80 transition-opacity " +
                                (selectedImage === index
                                  ? " opacity-80"
                                  : " opacity-0")
                              }
                            >
                              <p className="text-white text-sm">
                                {media.title || `View ${index + 1}`}
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                </div>
              </div> */}
            </div>
          </div>

          {/* Property Details Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div>
              <p className="text-gray-500 mb-1">Deposit Amount</p>
              <p className="font-medium">{property?.depositAmount || "-"}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Gate Closing Time</p>
              <p className="font-medium">{property?.gateClosingTime || "-"}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Notice Period</p>
              <p className="font-medium">
                {property?.noticePeriod + " " + property?.noticePeriodUnit ||
                  "-"}
              </p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Electricity Charges</p>
              <p className="font-medium">
                {property?.electricityCharges || "-"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div>
              <p className="text-gray-500 mb-1">Food Availability</p>
              <p className="font-medium">{property?.foodAvailability || "-"}</p>
            </div>
            {/* <div>
              <p className="text-gray-500 mb-1">Operating Since</p>
              <p className="font-medium">{property?.operatingSince || "-"}</p>
            </div> */}
            <div>
              <p className="text-gray-500 mb-1">Status</p>
              <p className="font-medium">{property?.status || "-"}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Available for</p>
              <p className="font-medium">{property?.availableFor || "-"}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Preferred Tenants</p>
              <p className="font-medium">{property?.preferredTenants || "-"}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div>
              <p className="text-gray-500 mb-1">Total Number of Beds</p>
              <p className="font-medium">{property?.totalBeds || "-"}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Total Available Beds</p>
              <p className="font-medium">
                {property?.totalAvailableBeds || "-"}
              </p>
            </div>
          </div>
          <div>
            {property?.landmarks && property.landmarks.length > 0 && (
              <div>
                <p className="text-gray-500 mb-1">Landmarks</p>
                <ul className="list-disc pl-5">
                  {property.landmarks.map((landmark, index) => (
                    <li key={index} className="font-medium">
                      {landmark}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Property Details */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main Info */}
            <div className="lg:col-span-3 space-y-8">
              {/* Add Map Section */}
              <div className="mt-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                  Location
                </h2>
                <LocationMap
                  latitude={property?.latitude}
                  longitude={property?.longitude}
                  googleMapLocation={property?.googleMapLocation}
                  address={property?.address}
                />
                {/* <div className="w-full h-[400px] rounded-lg overflow-hidden mb-6">
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-50">
                    {property?.googleMapLocation && (
                      <Link
                        href={property.googleMapLocation}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pointer-events-auto inline-block bg-white/90 dark:bg-[#1a1325]/90 px-6 py-2 rounded-full shadow-lg text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-[#2a1a3a] transition-all"
                      >
                        View on Map
                      </Link>
                    )}
                  </div>
                  {typeof property?.latitude === "number" &&
                  typeof property?.longitude === "number" ? (
                    <iframe
                      src={`https://www.google.com/maps?q=${property.latitude},${property.longitude}&z=15&output=embed`}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="blur-sm"
                    ></iframe>
                  ) : typeof property?.address === "string" &&
                    property.address.trim() !== "" ? (
                    <iframe
                      src={`https://www.google.com/maps?q=${encodeURIComponent(property.address)}&z=13&output=embed`}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    ></iframe>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200 rounded-lg">
                      <p className="text-gray-500">Map not available</p>
                    </div>
                  )}
                </div> */}
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                  Room Options
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {property?.rooms?.map((room, index) => (
                    <div
                      key={index}
                      className="border dark:border-[#3E2C5F] dark:bg-[#3E2C5F] dark:text-white rounded-lg overflow-hidden"
                    >
                      <div className="relative h-48 w-full">
                        <RoomMediaCarousel property={property} room={room} />
                      </div>
                      <div className="p-4">
                        <h3 className="text-xl font-semibold mb-2">
                          {room.occupancyType}
                        </h3>
                        <div className="space-y-3">
                          <div className="flex flex-col">
                            <div className="text-xl font-semibold">
                              ₹{room.rent}
                            </div>
                          </div>
                          {/* <div className="flex justify-between">
                            <span className="text-gray-600">
                              Room Dimension
                            </span>
                            <span className="font-medium">
                              {room.roomDimension || "-"}
                            </span>
                          </div> */}
                          {/* <div className="flex justify-between">
                            <span className="text-gray-600">
                              Rooms Available
                            </span>
                            <span className="font-medium">
                              {room.numberOfAvailableRooms}
                            </span>
                          </div> */}
                          <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-white">
                              Beds Available
                            </span>
                            <span className="font-medium">
                              {room.numberOfAvailableRooms}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-white">
                              Total Beds
                            </span>
                            <span className="font-medium">
                              {room.numberOfRooms}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium mb-2">
                              Amenities
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {room.roomAmenities?.map((amenityId, i) => {
                                const matchingAmenity = amenitiesList.find(
                                  (amenity) => amenity.id === amenityId
                                );

                                return matchingAmenity ? (
                                  <span
                                    key={i}
                                    className="flex items-center text-sm text-gray-600 dark:bg-white dark:text-[#3E2C5F] dark:px-2 dark:py-0.5 dark:rounded-md"
                                  >
                                    <img
                                      src={`/${matchingAmenity.svgIcon}`}
                                      alt={matchingAmenity.name}
                                      width="16"
                                      height="16"
                                      className="mr-1 dark:brightness-200"
                                    />
                                    {matchingAmenity.name}
                                  </span>
                                ) : null;
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="lg:col-span-3 space-y-8">
              {/* Amenities Section */}
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                  Amenities
                </h2>
                {!property?.propertyAmenities ||
                property.propertyAmenities.length == 0 ? (
                  "No amenities"
                ) : (
                  <div className="grid grid-cols-3 gap-4">
                    {property?.propertyAmenities?.map((amenityId, index) => {
                      // Find matching amenity from amenitiesList using the ID
                      const matchingAmenity = amenitiesList.find(
                        (amenity) => amenity.id === amenityId
                      );

                      return matchingAmenity ? (
                        <div
                          key={index}
                          className="flex flex-col items-center justify-center text-gray-600 dark:text-white"
                        >
                          <img
                            src={`/${matchingAmenity.svgIcon}`}
                            alt={matchingAmenity.name}
                            width="40"
                            height="40"
                            className="dark:brightness-200"
                          />
                          <span className="mt-2 text-center">
                            {matchingAmenity.name}
                          </span>
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              {/* Rules Section */}
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                  House Rules
                </h2>
                {!property?.propertyHouseRules ||
                property.propertyHouseRules.length == 0 ? (
                  "No house rules"
                ) : (
                  <div className="grid grid-cols-3 gap-4">
                    {property?.propertyHouseRules?.map((ruleId, index) => {
                      // Find matching rule from houseRulesList using the ID
                      const matchingRule = houseRulesList.find(
                        (rule) => rule.id === ruleId
                      );

                      return matchingRule ? (
                        <div
                          key={index}
                          className="flex flex-col items-center justify-center text-gray-600 dark:text-white"
                        >
                          <img
                            src={`/${matchingRule.svgIcon}`}
                            alt={matchingRule.rule}
                            width="40"
                            height="40"
                            className="dark:brightness-200"
                          />
                          <span className="mt-2 text-center">
                            {matchingRule.rule}
                          </span>
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Reviews Section */}
            <div className="lg:col-span-2 space-y-8">
              <div className="border-t pt-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-y-2 mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                    Ratings and reviews
                  </h2>
                  <div className="text-sm text-gray-500">
                    Ratings and reviews are verified
                  </div>
                </div>

                {/* Rating Overview */}
                <div className="flex items-center gap-4 mb-8">
                  <div>
                    <div className="text-5xl font-medium">
                      {Math.round(reviewStats.avgRating)}
                    </div>
                    <div className="flex text-yellow-400 mt-1">
                      {"★".repeat(Math.round(reviewStats.avgRating))}
                      {"☆".repeat(5 - Math.round(reviewStats.avgRating))}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {reviewStats.totalRatings} reviews
                    </div>
                  </div>

                  <div className="flex-1">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <div key={rating} className="flex items-center gap-2">
                        <div className="w-8">{rating}</div>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#5F259F]"
                            style={{
                              width: `${(reviewStats.ratingFrequency[rating] / reviewStats.totalRatings) * 100 || 0}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add Review Section */}
                <div className="mb-8">
                  {reviews.filter((rev) => rev.userId === user?.id).length ==
                    0 && (
                    <>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                        Write a Review
                      </h3>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Rating
                        </label>
                        <div className="flex items-center">
                          <Rating
                            name="rating"
                            value={reviewRating}
                            onChange={(event, newValue) =>
                              setReviewRating(newValue)
                            }
                            precision={1}
                            size="large"
                            sx={{
                              color: "#FFD700",
                              "& .MuiRating-iconFilled": {
                                color: "#FFD700",
                              },
                              "& .MuiRating-iconHover": {
                                color: "#FFD700",
                              },
                              "& .MuiRating-iconEmpty": {
                                color: "#555", // or "#888" for better visibility in dark mode
                              },
                            }}
                          />
                        </div>
                      </div>

                      <textarea
                        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#5F259F] focus:border-transparent"
                        rows="4"
                        placeholder="Share your experience..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                      ></textarea>
                      <button
                        className="mt-4 px-6 py-2 bg-[#5F259F] text-white rounded-lg hover:bg-[#4a1d7a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleSubmitReview}
                        disabled={submitting}
                      >
                        {submitting ? "Submitting..." : "Submit Review"}
                      </button>
                    </>
                  )}
                </div>

                {/* Reviews */}
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-t pt-6">
                      <div className="flex items-center mb-2">
                        <Image
                          src={review.user.profileImage || "/logo.png"}
                          alt={review.user.username || "Anonymous"}
                          width={40}
                          height={40}
                          className="rounded-full aspect-square object-fill h-10 w-10 overflow-hidden mr-4"
                        />
                        <div className="font-medium text-gray-900 dark:text-white">
                          {review.user.name || "Anonymous"}
                        </div>
                        <div className="flex text-yellow-400 ml-4">
                          {"★".repeat(review.rating)}
                          {"☆".repeat(5 - review.rating)}
                        </div>
                        <div className="ml-4 text-sm text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex gap-2 items-end ">
                        <p className="text-gray-600 dark:text-gray-400">
                          {review.review || "No written review"}
                        </p>
                        {user?.id === review.userId && (
                          <button
                            onClick={() => handleDeleteReview(review.id)}
                            className="mt-2 text-white flex px-2 py-1 rounded-md gap-1 bg-red-500 hover:bg-red-700 text-sm"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                clipRule="evenodd"
                              />
                            </svg>{" "}
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {isModalOpen && (
        <BookVisit
          onClose={() => setIsModalOpen(false)}
          propertyId={propertyId}
        />
      )}
    </div>
  );
}
