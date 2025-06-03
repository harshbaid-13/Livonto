"use client";

import { useState, useEffect } from "react";
import { apiService } from "auth/services/apiService";
import { UserCircle } from "lucide-react";
import { Loader } from "./Loader";

function UserProfile({ userId }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  console.log("Current profile state:", profile);
  console.log("UserProfile component rendered with userId:", userId);

  const fetchUserProfile = async () => {
    console.log("fetchUserProfile called with userId:", userId);
    setLoading(true);
    try {
      const response = await apiService({
        url: `/profile/${userId}`,
        method: "GET",
      });

      console.log("Raw API Response:", response);

      if (response.error) {
        console.error("Error fetching user profile:", response.error);
        return;
      }

      // Check the exact structure of the response
      console.log("Response data structure:", {
        hasData: !!response?.data,
        dataType: typeof response?.data,
        dataKeys: response?.data ? Object.keys(response?.data) : null
      });

      if (response?.data?.data) {
        // Extract the actual user data from response.data.data
        const newProfileData = { ...response.data.data };
        console.log("Setting new profile data:", newProfileData);
        setProfile(newProfileData);
      } else {
        console.error("No data received from API");
        setProfile(null);
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("useEffect triggered with userId:", userId);
    if (userId) {
      fetchUserProfile();
    } else {
      console.log("No userId provided");
      setProfile(null);
    }
  }, [userId]);

  // Add a refresh function that can be called when needed
  const refreshProfile = () => {
    console.log("Refreshing profile data");
    if (userId) {
      fetchUserProfile();
    }
  };

  // Add event listener for page visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("Page became visible, refreshing profile");
        refreshProfile();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [userId]);

  // Add a debug effect to monitor profile changes
  useEffect(() => {
    console.log("Profile state updated:", profile);
  }, [profile]);

  if (loading) {
    console.log("Rendering loading state");
    return <Loader />;
  }

  console.log("Rendering profile with data:", profile);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-lg overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-[#5F259F] to-[#7B3FB5] px-6 py-4">
            <h1 className="text-2xl font-bold text-white">User Profile</h1>
          </div>

          {/* Profile Image Section */}
          <div className="flex justify-center -mt-8 mb-4">
            <div className="relative bg-[#7438af] rounded-full">
              {profile?.profileImage ? (
               <img
               src={profile?.profileImage}
               alt="Profile"
               className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 shadow-lg object-cover"
             />
              ) : (
                <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 shadow-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <UserCircle className="w-20 h-20 text-gray-400 dark:text-gray-500" />
                </div>
              )}
            </div>
          </div>

          {/* User Stats Section */}
          <div className="px-6 pb-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Username
                </p>
                <p className="mt-1 text-xl font-semibold text-[#5F259F] dark:text-[#7B3FB5]">
                  {profile?.username || "-"}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Role
                </p>
                <p className="mt-1 text-xl font-semibold text-[#5F259F] dark:text-[#7B3FB5]">
                  {profile?.role || "-"}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Member Since
                </p>
                <p className="mt-1 text-xl font-semibold text-[#5F259F] dark:text-[#7B3FB5]">
                  {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "-"}
                </p>
              </div>
            </div>
          </div>

          {/* User Details Section */}
          <div className="p-6">
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name
                  </label>
                  <div className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white">
                    {profile?.name || "-"}
                  </div>
                </div>

                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Address
                  </label>
                  <div className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white">
                    {profile?.email || "-"}
                  </div>
                </div>

                {/* Phone Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number
                  </label>
                  <div className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white">
                    {profile?.phone || "-"}
                  </div>
                </div>

                {/* Occupation Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Occupation
                  </label>
                  <div className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white">
                    {profile?.occupation || "-"}
                  </div>
                </div>

                {/* Gender Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Gender
                  </label>
                  <div className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white">
                    {profile?.gender || "-"}
                  </div>
                </div>

                {/* City Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    City
                  </label>
                  <div className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white">
                    {profile?.city || "-"}
                  </div>
                </div>
              </div>

              {/* Address Field - Full Width */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Address
                </label>
                <div className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white min-h-[80px]">
                  {profile?.address || "-"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { UserProfile };
