import { apiService } from "auth/services/apiService";
import { useAuthStore } from "auth/store/authStore";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

const BookVisit = ({ onClose, propertyId }) => {
  const router = useRouter();
  const { user } = useAuthStore();
  console.log(user);
  const isComplete = user?.isComplete;
  const [comments, setComments] = useState("");
  const [preferredDate, setPreferredDate] = useState("");

  const handleSubmit = async () => {
    const additionalInfo = comments || null;
    const body = {
      propertyId: propertyId,
      additionalInfo,
      preferredDate,
    };

    try {
      const { data, error } = await apiService({
        url: "/visit/create",
        method: "POST",
        data: body,
      });
      if (error) {
        toast.error(error?.message || "Failed to book visit");
        onClose();
        if (
          error?.message ===
          "You already have an active visit request for this property"
        ) {
          router.push("/my-visits");
        }
      } else {
        toast.success(data.message);
        onClose();
        router.push("/my-visits");
      }
    } catch (error) {
      console.error("Error submitting visit details:", error);
    }
  };
  const handleGoogleSignIn = () => {
    // sessionStorage.setItem("returnUrl", window.location.pathname);
    const callbackUrl = window.location.pathname + window.location.search;
    // window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  };
  function getTodayInIST() {
    const now = new Date();
    const istOffset = 5.5 * 60; // IST is UTC+5:30 in minutes
    const localOffset = now.getTimezoneOffset(); // in minutes
    const istTime = new Date(now.getTime() + (istOffset - localOffset) * 60000);
    return istTime.toISOString().split('T')[0];
  }
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      {isComplete && user && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 w-full max-w-md mx-4 shadow-xl transform transition-all duration-300 ease-in-out hover:scale-[1.02]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Book a Visit
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Preferred Visit Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                min={getTodayInIST()}
                required
                className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-[#5F259F] focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Additional Comments
              </label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Any specific requirements or questions?"
                className="w-full h-32 px-4 py-2 border rounded-md focus:ring-2 focus:ring-[#5F259F] focus:border-transparent resize-none dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2.5 bg-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-[#5F259F] focus:ring-offset-2 transition-colors duration-200"
            >
              Book Visit
            </button>
          </div>
        </div>
      )}
      {!isComplete && user && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 w-full max-w-md mx-4 shadow-xl text-center transform transition-all duration-300 ease-in-out hover:scale-[1.02]">
          <div className="mb-6">
            <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-yellow-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Complete Your Profile
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Please complete your profile first to book a visit. This helps us
              provide you with better service.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => (window.location.href = "/my-profile")}
                className="px-6 py-2.5 bg-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-[#5F259F] focus:ring-offset-2 transition-colors duration-200"
              >
                Complete Profile
              </button>
            </div>
          </div>
        </div>
      )}
      {!isComplete && !user && (
        <div className="bg-white dark:bg-[#3e2c5f] rounded-lg p-8 w-full max-w-md mx-4 shadow-xl text-center transform transition-all duration-300 ease-in-out hover:scale-[1.02]">
          <div className="mb-6">
            <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-yellow-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Sign In to continue
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
            Please sign in to book a visit. Then complete your profile to quickly access all features.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-[#5F259F] transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleGoogleSignIn}
                className="px-6 py-2.5 bg-[#5F259F] dark:bg-white dark:text-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-[#5F259F] focus:ring-offset-2 transition-colors duration-200"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookVisit;
