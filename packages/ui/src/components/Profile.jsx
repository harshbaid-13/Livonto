"use client";

import { useState, useEffect, useRef } from "react";
import { apiService } from "auth/services/apiService";
import {
  UserCircle,
  Pencil,
  AlertCircle,
  Save,
  Copy,
  CheckCheck,
} from "lucide-react";
import { Loader } from "./Loader";
import toast from "react-hot-toast";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [copied, setCopied] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const ref = useRef(null);
  const isFirstRender = useRef(true);

  const fileInputRef = useRef(null);

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Referral code copied!");
      setTimeout(() => setCopied(false), 10000); // 5 seconds reset
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append(
      "upload_preset",
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
    );

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`,
        {
          method: "POST",
          body: formData,
        }
      );
      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message);
      }

      return data.secure_url;
    } catch (error) {
      console.error("Upload error:", error);
      throw error;
    }
  };
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await uploadToCloudinary(file);
      setFormData((prev) => ({
        ...prev,
        profileImage: url,
      }));
      setProfileImage(url);
    }
  };

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await apiService({
        url: "/profile",
        method: "GET",
      });

      if (response.error) {
        console.error("Error fetching profile:", response.error);
        return;
      }

      const profileData = response?.data?.data;
      console.log(profileData);

      setProfile(profileData);
      setFormData(profileData?.profile || {});
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await apiService({
        url: "/profile/update",
        method: "PUT",
        data: formData,
      });

      if (response.error) {
        console.error("Error updating profile:", response.error);
        return;
      }

      setProfile(formData);
      setIsEditing(false);
      fetchProfile();
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      console.log("f");
      return;
    }
    console.log("s");
    handleSave();
  }, [profileImage]);

  const handleCancel = () => {
    setFormData(profile?.profile || {});
    setIsEditing(false);
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading && <Loader />}

        {profile?.mandatoryMissingFields &&
          profile.mandatoryMissingFields.length > 0 && (
            <div className="mb-6 bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 mt-0.5" />
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                    Complete Your Profile
                  </h3>
                  <div className="mt-1 text-sm text-yellow-700 dark:text-yellow-300">
                    Please complete the following mandatory fields to proceed
                    with booking visits:
                    <ul className="list-disc list-inside mt-1">
                      {profile.mandatoryMissingFields.map((field, index) => (
                        <li key={index} className="capitalize">
                          {field.replace(/_/g, " ").toLowerCase()}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-lg overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-[#5F259F] to-[#7B3FB5] px-6 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white">Profile</h1>
            <button
              onClick={() => {
                setIsEditing((prev) => {
                  if (!prev) {
                    ref.current.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    });
                    setTimeout(() => {
                      ref.current.focus();
                    }, 300);
                  } else {
                    handleSave();
                  }
                  return !prev;
                });
              }}
              className="p-2 rounded-full hover:bg-white/20 transition-colors"
            >
              {isEditing ? (
                <Save className="w-5 h-5 text-white" />
              ) : (
                <Pencil className="w-5 h-5 text-white" />
              )}
            </button>
          </div>

          {/* Profile Image Section */}
          <div className="flex justify-center -mt-8 mb-4">
            <div className="relative bg-[#7438af] rounded-full">
              {profile?.profile?.profileImage ? (
                <img
                  src={profile?.profile?.profileImage}
                  alt="Profile"
                  className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 shadow-lg object-cover"
                />
              ) : (
                <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 shadow-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <UserCircle className="w-20 h-20 text-gray-400 dark:text-gray-500" />
                </div>
              )}

              {/* Always-visible Pencil Button */}
              <button
                onClick={() => {
                  fileInputRef.current?.click();
                }}
                className={
                  "absolute -bottom-1 -right-1 p-3 rounded-full shadow-md transition border cursor-pointer bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border-gray-300 dark:border-gray-600"
                }
              >
                <Pencil className="w-4 h-4 text-gray-700 dark:text-gray-200" />
              </button>

              {/* Hidden File Input */}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Referral Stats Section */}
          <div className="px-6 pb-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Referral Code
                  </p>
                  {profile?.profile?.referralCode &&
                    (copied ? (
                      <CheckCheck className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy
                        onClick={() =>
                          handleCopy(profile?.profile?.referralCode)
                        }
                        className="w-4 h-4 cursor-pointer"
                      />
                    ))}
                </div>
                <p className="mt-1 text-xl font-semibold text-[#5F259F] dark:text-[#7B3FB5]">
                  {profile?.profile?.referralCode || "-"}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Total Referrals
                </p>
                <p className="mt-1 text-xl font-semibold text-[#5F259F] dark:text-[#7B3FB5]">
                  {profile?.profile?.referrals || 0}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Paid Referrals
                </p>
                <p className="mt-1 text-xl font-semibold text-[#5F259F] dark:text-[#7B3FB5]">
                  {profile?.profile?.paidReferrals || 0}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Completion
                </p>
                <p className="mt-1 text-xl font-semibold text-[#5F259F] dark:text-[#7B3FB5]">
                  {profile?.completionPercentage || 0}%
                </p>
              </div>
            </div>
          </div>

          {/* Form Section */}
          <div className="p-6">
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name
                  </label>
                  <input
                    ref={ref}
                    type="text"
                    name="name"
                    value={formData?.name || ""}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-md ${!isEditing ? "bg-gray-100 dark:bg-gray-700" : "bg-white dark:bg-gray-600"} text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#5F259F]`}
                  />
                </div>

                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData?.email || ""}
                    onChange={handleInputChange}
                    disabled={true}
                    className={`w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#5F259F]`}
                  />
                </div>

                {/* Phone Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData?.phone || ""}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-md ${!isEditing ? "bg-gray-100 dark:bg-gray-700" : "bg-white dark:bg-gray-600"} text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#5F259F]`}
                  />
                </div>

                {/* Occupation Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Occupation
                  </label>
                  <input
                    type="text"
                    name="occupation"
                    value={formData?.occupation || ""}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-md ${!isEditing ? "bg-gray-100 dark:bg-gray-700" : "bg-white dark:bg-gray-600"} text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#5F259F]`}
                  />
                </div>

                {/* Gender Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Gender
                  </label>
                  <input
                    type="text"
                    name="gender"
                    value={formData?.gender || ""}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-md ${!isEditing ? "bg-gray-100 dark:bg-gray-700" : "bg-white dark:bg-gray-600"} text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#5F259F]`}
                  />
                </div>

                {/* City Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData?.city || ""}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-md ${!isEditing ? "bg-gray-100 dark:bg-gray-700" : "bg-white dark:bg-gray-600"} text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#5F259F]`}
                  />
                </div>
              </div>

              {/* Address Field - Full Width */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Address
                </label>
                <textarea
                  name="address"
                  value={formData?.address || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  rows="3"
                  className={`w-full px-4 py-2 rounded-md ${!isEditing ? "bg-gray-100 dark:bg-gray-700" : "bg-white dark:bg-gray-600"} text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#5F259F] resize-none`}
                />
              </div>

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex justify-end gap-4">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-6 py-2 bg-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-[#5F259F] focus:ring-offset-2"
                  >
                    Save Changes
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export { Profile };
