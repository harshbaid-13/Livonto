"use client";
import { property_image_type, occupancy_type } from "ui";
import { apiService } from "auth/services/apiService";
import { useState, useRef } from "react";
import toast from "react-hot-toast";

export default function MediaUpload({ formData, updateFormData }) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  console.log(formData);
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = [...e.dataTransfer.files];
    handleFiles(files);
  };

  const handleFileInput = (e) => {
    const files = [...e.target.files];
    handleFiles(files);
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append(
      "upload_preset",
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
    ); // Replace with your Cloudinary upload preset

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`, // Replace with your cloud name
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

  const handleFiles = async (files) => {
    setUploadError("");
    setUploading(true);

    try {
      // Validate files
      const validFiles = files.filter((file) => {
        const isValid =
          file.type.startsWith("image/") || file.type.startsWith("video/");
        if (!isValid) {
          setUploadError("Please upload only image or video files");
        }
        return isValid;
      });

      if (validFiles.length === 0) {
        setUploading(false);
        return;
      }

      // Upload each file to Cloudinary and get URLs
      const uploadPromises = validFiles.map(async (file, index) => {
        try {
          const url = await uploadToCloudinary(file);
          const maxOrder =
            formData.images.length > 0
              ? Math.max(...formData.images.map((img) => img.order || 1))
              : 0;
          return {
            url,
            title: "",
            tag: "",
            order: maxOrder + index + 1, // Increment order for each file
            description: "",
            type: file.type.startsWith("video/")
              ? property_image_type.VIDEO
              : property_image_type.IMAGE,
          };
        } catch (error) {
          toast.error(`Failed to upload ${file.name}`);
          return null;
        }
      });

      const uploadedMedia = (await Promise.all(uploadPromises)).filter(Boolean);

      // Update form data with new media
      updateFormData({
        images: [...formData.images, ...uploadedMedia],
      });
    } catch (error) {
      setUploadError("Error uploading files. Please try again.");
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveMedia = async (indexToRemove) => {
    // Extract publicId from the URL
    const url = formData.images[indexToRemove].url;
    const publicId = url.split("/").pop().split(".")[0];
    try {
      const { data, error } = await apiService({
        url: `/property/images/${publicId}`,
        method: "DELETE",
      });

      if (error) {
        toast.error(error.message);
        throw new Error("Failed to delete image from Cloudinary");
      }
      toast.success("Image deleted successfully");
      updateFormData({
        images: formData.images.filter((_, index) => index !== indexToRemove),
      });
    } catch (error) {
      console.error("Error deleting image:", error);
      toast.error("Failed to delete image");
    }
  };

  const handleMediaMetadata = (index, field, value) => {
    // Special handling for order field to prevent duplicates and ensure a value
    if (field === "order") {
      if (value === null || value === "") {
        toast.error("Order number is required. Please provide a value.");
        return; // Don't update if empty
      }

      // Check if this order number already exists in another image
      const isDuplicate = formData.images.some(
        (media, i) => i !== index && media.order === value
      );

      if (isDuplicate) {
        toast.error(
          "This order number is already in use. Please choose a different number."
        );
        return; // Don't update if duplicate
      }
    }

    const updatedMedia = formData.images.map((media, i) => {
      if (i === index) {
        return { ...media, [field]: value };
      }
      return media;
    });
    updateFormData({ images: updatedMedia });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">Upload Media</h2>

      {/* Drag & Drop Zone */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-6 ${
          dragActive ? "border-primary-500 bg-primary-50" : "border-gray-300"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          onChange={handleFileInput}
          className="hidden"
        />

        <div className="text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-[#5F259F] hover:bg-[#6f2eb8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Select Files"}
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            or drag and drop your images/videos here
          </p>
        </div>
      </div>

      {/* Error Message */}
      {uploadError && <p className="text-sm text-red-600">{uploadError}</p>}

      {/* Media Preview Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {formData.images.map((media, index) => (
          <div key={index} className="relative">
            <div className="aspect-w-16 aspect-h-9 rounded-lg overflow-hidden">
              {media.type === property_image_type.VIDEO ? (
                <video
                  src={media.url}
                  controls
                  className="object-cover w-full h-full"
                />
              ) : (
                <img
                  src={media.url}
                  alt={media.title || `Media ${index + 1}`}
                  className="object-cover w-full h-full"
                />
              )}
            </div>

            <div className="mt-2 space-y-2">
              <input
                type="text"
                value={media.title}
                onChange={(e) =>
                  handleMediaMetadata(index, "title", e.target.value)
                }
                placeholder="Title"
                className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
              <div className="relative">
                <input
                  type="text"
                  value={media.tag}
                  onChange={(e) =>
                    handleMediaMetadata(index, "tag", e.target.value)
                  }
                  placeholder="Tag"
                  list="occupancyTypes"
                  className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
                <datalist id="occupancyTypes">
                  {formData?.rooms?.map((room, idx) => (
                    <option key={idx} value={room.roomName} />
                  ))}
                </datalist>
              </div>
              <input
                type="number"
                value={media.order === null ? "" : media.order}
                onChange={(e) =>
                  handleMediaMetadata(
                    index,
                    "order",
                    e.target.value === "" ? null : Number(e.target.value)
                  )
                }
                placeholder="Order"
                className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
              <textarea
                value={media.description}
                onChange={(e) =>
                  handleMediaMetadata(index, "description", e.target.value)
                }
                placeholder="Description"
                rows={2}
                className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <button
              type="button"
              onClick={() => handleRemoveMedia(index)}
              className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-full hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <svg
                className="h-4 w-4"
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
        ))}
      </div>
    </div>
  );
}
