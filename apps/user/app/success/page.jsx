"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiService } from "auth/services/apiService";
import { useAuthStore } from "auth/store/authStore";

export default function SuccessPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatestBooking = async () => {
      try {
        // Try to get booking from localStorage first (if passed from payment flow)
        const storedBooking = localStorage.getItem('lastBooking');
        if (storedBooking) {
          setBooking(JSON.parse(storedBooking));
          localStorage.removeItem('lastBooking'); // Clean up
          setLoading(false);
          return;
        }

        // Fallback: fetch user's latest booking
        // if (user?.id) {
        //   const { data, error } = await apiService({
        //     url: "/booking/user/latest",
        //     method: "GET",
        //   });
          
        //   if (data?.data) {
        //     setBooking(data.data);
        //   }
        // }
      } catch (error) {
        console.error("Error fetching booking:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestBooking();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#1a1325]">
        <div className="text-lg font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-[#1a1325] px-4 py-12">
      <div className="bg-white dark:bg-[#3e2c5f] rounded-lg shadow-lg p-8 max-w-xl w-full text-center">
        <div className="mb-6">
          <svg className="mx-auto h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2l4-4m6 2a9 9 0 11-18 0a9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2 text-[#5F259F] dark:text-[#d8b4ff]">Payment Successful!</h1>
        <p className="text-gray-700 dark:text-gray-300 mb-6">Your booking is confirmed. Thank you for choosing Livonto!</p>
        
        {booking && (
          <>
            {/* Booking Details */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
              <h2 className="text-lg font-semibold mb-2">Booking Details</h2>
              <div className="text-gray-900 dark:text-white font-medium">{booking.property?.name}</div>
              <div className="text-gray-700 dark:text-gray-300 text-sm">Booking ID: {booking.id}</div>
              <div className="text-gray-700 dark:text-gray-300 text-sm">Amount Paid: ₹{booking.paidAmount}</div>
            </div>

            {/* Manager Info */}
            {booking.property?.manager && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
                <h2 className="text-lg font-semibold mb-2">Manager Contact</h2>
                <div className="text-gray-900 dark:text-white font-medium">{booking.property.manager.name}</div>
                {booking.property.manager.phone && (
                  <div className="text-gray-700 dark:text-gray-300 text-sm">
                    Phone: <a href={`tel:${booking.property.manager.phone}`} className="text-[#5F259F] hover:underline">{booking.property.manager.phone}</a>
                  </div>
                )}
                {booking.property.manager.email && (
                  <div className="text-gray-700 dark:text-gray-300 text-sm">
                    Email: <a href={`mailto:${booking.property.manager.email}`} className="text-[#5F259F] hover:underline">{booking.property.manager.email}</a>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Fallback Manager Info */}
        {booking && (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
            <h2 className="text-lg font-semibold mb-2">Need Help?</h2>
            <div className="text-gray-700 dark:text-gray-300 text-sm">
              Contact our support team for any questions about your booking.
            </div>
            <div className="text-gray-700 dark:text-gray-300 text-sm mt-2">
              Phone: <a href="tel:6293010501" className="text-[#5F259F] hover:underline">6293010501</a>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button
            onClick={() => router.push("/my-visits")}
            className="flex-1 px-6 py-2 bg-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] transition-colors"
          >
            View My Bookings
          </button>
          <button
            onClick={() => router.push("/")}
            className="flex-1 px-6 py-2 border border-[#5F259F] text-[#5F259F] rounded-md hover:bg-[#5F259F] hover:text-white transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    </div>
  );
} 