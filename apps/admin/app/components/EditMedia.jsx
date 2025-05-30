"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { property_image_type, Loader, occupancy_type } from "ui";
import toast from "react-hot-toast";
import { apiService } from "auth/services/apiService";

export default function EditMedia({ propertyId }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [propertyMedia, setPropertyMedia] = useState([]);
  const [propertyRooms, setPropertyRooms] = useState([]);

  // Fetch property data
  const fetchProperty = async () => {
    setLoading(true);
    try {
      const { data, error } = await apiService({
        url: `/property/detail/${propertyId}`,
        method: "GET",
      });
      if (error) {
        console.log(error);
        toast.error(error.message || "Something went wrong");
        return;
      }
      if (data?.data) {
        // Set property media if available
        if (data.data.images && Array.isArray(data.data.images)) {
          setPropertyMedia(data.data.images);
        }
        if (data.data.rooms && Array.isArray(data.data.rooms)) {
          setPropertyRooms(data.data.rooms);
          console.log(data.data.rooms);
        }
      }
    } catch (error) {
      console.error("Error fetching property:", error);
      toast.error("Failed to load property data");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchProperty();
  }, [propertyId]);

  // Media handling functions
  const handleMediaMetadata = (index, field, value) => {
    // Special handling for order field to prevent duplicates and ensure a value
    if (field === "order") {
      if (value === null || value === "") {
        toast.error("Order number is required. Please provide a value.");
        return; // Don't update if empty
      }

      // Check if this order number already exists in another image
      const isDuplicate = propertyMedia.some(
        (media, i) => i !== index && media.order === value
      );

      if (isDuplicate) {
        toast.error(
          "This order number is already in use. Please choose a different number."
        );
        return; // Don't update if duplicate
      }
    }

    const updatedMedia = propertyMedia.map((media, i) => {
      if (i === index) {
        return { ...media, [field]: value };
      }
      return media;
    });
    setPropertyMedia(updatedMedia);
  };

  const handleRemoveMedia = async (indexToRemove, imageId = null) => {
    try {
      // Extract publicId from the URL if needed
      const url = propertyMedia[indexToRemove].url;
      const publicId = url.split("/").pop().split(".")[0];
      let response;
      if (imageId) {
        response = await apiService({
          url: `/property/images/${imageId}/${publicId}`,
          method: "DELETE",
        });
      } else {
        response = await apiService({
          url: `/property/images/${publicId}`,
          method: "DELETE",
        });
      }
      const { data, error } = response;
      if (error) {
        toast.error(error.message || "Failed to delete image");
        throw new Error("Failed to delete image");
      }

      toast.success(data.message);
      setPropertyMedia(
        propertyMedia.filter((_, index) => index !== indexToRemove)
      );
    } catch (error) {
      console.error("Error deleting media:", error);
      toast.error("Failed to delete media");
    }
  };

  const handleUpdateMedia = async () => {
    setLoading(true);
    try {
      // Create an array of promises for each image update
      console.log(propertyMedia);
      const updatePromises = propertyMedia.map(async (media) => {
        // Skip images without an id
        if (!media.id) {
          console.warn("Skipping image update - no image ID found");
          return null;
        }
        return apiService({
          url: `/property/images/${media.id}`,
          method: "PUT",
          data: {
            title: media.title,
            description: media.description,
            tag: media.tag,
            order: media.order,
          },
        });
      });

      // Filter out null promises and execute all updates
      const results = await Promise.all(updatePromises.filter(Boolean));

      // Check for errors
      const errors = results.filter((result) => result.error);
      if (errors.length > 0) {
        toast.error(`Failed to update ${errors.length} images`);
        return;
      }

      toast.success("Media updated successfully");
    } catch (error) {
      console.error("Error updating media:", error);
      toast.error("Failed to update media");
    } finally {
      setLoading(false);
    }
  };

  // Add new media upload functionality
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [newMediaItems, setNewMediaItems] = useState([]);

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
            [...propertyMedia, ...newMediaItems].length > 0
              ? Math.max(
                  ...[...propertyMedia, ...newMediaItems].map(
                    (img) => img.order || 1
                  )
                )
              : 0;

          // Create new media object but don't save to backend yet
          return {
            url,
            title: "",
            tag: "",
            order: maxOrder + index + 1, // Increment order for each file
            description: "",
            type: file.type.startsWith("video/")
              ? property_image_type.VIDEO
              : property_image_type.IMAGE,
            propertyId: propertyId,
            // Flag to indicate this is a new item not yet saved to DB
            isNew: true,
          };
        } catch (error) {
          toast.error(`Failed to upload ${file.name}`);
          return null;
        }
      });

      const uploadedMedia = (await Promise.all(uploadPromises)).filter(Boolean);

      // Add to new media items state
      setNewMediaItems([...newMediaItems, ...uploadedMedia]);
      toast.success(
        `Successfully uploaded ${uploadedMedia.length} new media items`
      );
    } catch (error) {
      setUploadError("Error uploading files. Please try again.");
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  // Handle metadata changes for new media
  const handleNewMediaMetadata = (index, field, value) => {
    // Special handling for order field to prevent duplicates and ensure a value
    if (field === "order") {
      if (value === null || value === "") {
        toast.error("Order number is required. Please provide a value.");
        return; // Don't update if empty
      }

      // Check if this order number already exists in another image
      const isDuplicate = [...propertyMedia, ...newMediaItems].some(
        (media, i) =>
          (i !== index || media.isNew !== true) && media.order === value
      );

      if (isDuplicate) {
        toast.error(
          "This order number is already in use. Please choose a different number."
        );
        return; // Don't update if duplicate
      }
    }

    const updatedNewMedia = newMediaItems.map((media, i) => {
      if (i === index) {
        return { ...media, [field]: value };
      }
      return media;
    });
    setNewMediaItems(updatedNewMedia);
  };

  // Remove new media item (not yet saved to DB)
  const handleRemoveNewMedia = (indexToRemove) => {
    // Extract publicId from the URL
    const url = newMediaItems[indexToRemove].url;
    const publicId = url.split("/").pop().split(".")[0];

    // Delete from Cloudinary
    apiService({
      url: `/property/images/${publicId}`,
      method: "DELETE",
    })
      .then(({ data, error }) => {
        if (error) {
          toast.error(error.message || "Failed to delete image");
          return;
        }
        toast.success("Image removed");
      })
      .catch((error) => {
        console.error("Error deleting media:", error);
      });

    // Remove from state
    setNewMediaItems(
      newMediaItems.filter((_, index) => index !== indexToRemove)
    );
  };

  // Save new media items to database
  const handleSaveNewMedia = async () => {
    setLoading(true);
    try {
      // Check if all new media items have order values
      const missingOrder = newMediaItems.some(
        (item) => item.order === null || item.order === undefined
      );
      if (missingOrder) {
        toast.error("All media items must have an order number");
        setLoading(false);
        return;
      }

      // Create an array of promises for each new media save
      const savePromises = newMediaItems.map(async (media) => {
        const { url, title, description, tag, order, type, propertyId } = media;

        return apiService({
          url: `/property/${media.propertyId}/images`,
          method: "POST",
          data: {
            images: [
              {
                url,
                title,
                description,
                tag,
                order,
                type,
                propertyId,
              },
            ],
          },
        });
      });

      // Execute all saves
      const results = await Promise.all(savePromises);

      // Check for errors
      const errors = results.filter((result) => result.error);
      if (errors.length > 0) {
        toast.error(`Failed to save ${errors.length} media items`);
        return;
      }

      // Get the saved media items with their IDs
      // const savedMedia = results.map((result) => result.data.data);

      // Add to property media and clear new media items
      // setPropertyMedia([...propertyMedia, ...savedMedia]);
      // refersh the page
      fetchProperty();
      setNewMediaItems([]);

      toast.success("New media saved successfully");
    } catch (error) {
      console.error("Error saving new media:", error);
      toast.error("Failed to save new media");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-accent-foreground mb-8">
              Property Media
            </h1>

            {/* Add New Media Section */}
            <div className="bg-card rounded-lg shadow-lg p-6 mb-8">
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Add New Media
                </h2>

                {/* Drag & Drop Zone */}
                <div
                  className={`relative border-2 border-dashed rounded-lg p-6 ${
                    dragActive
                      ? "border-primary-500 bg-primary-50"
                      : "border-gray-300"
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
                {uploadError && (
                  <p className="text-sm text-red-600">{uploadError}</p>
                )}

                {/* New Media Preview Grid */}
                {newMediaItems.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      New Media Items
                    </h3>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {newMediaItems.map((media, index) => (
                        <div key={index} className="relative">
                          <div className="aspect-w-16 aspect-h-9 rounded-lg overflow-hidden">
                            {media.type === property_image_type.IMAGE && (
                              <img
                                src={media.url}
                                alt={media.title || `New image ${index + 1}`}
                                className="rounded-lg object-cover h-32 w-full"
                              />
                            )}
                            {media.type === property_image_type.VIDEO && (
                              <video
                                src={media.url}
                                alt={media.title || `New video ${index + 1}`}
                                className="rounded-lg object-cover h-32 w-full"
                                controls
                              />
                            )}
                          </div>

                          <div className="mt-2 space-y-2">
                            <input
                              type="text"
                              value={media.title || ""}
                              onChange={(e) =>
                                handleNewMediaMetadata(
                                  index,
                                  "title",
                                  e.target.value
                                )
                              }
                              placeholder="Title"
                              className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                            />
                            <div>
                              <input
                                type="text"
                                value={media.tag || ""}
                                list="occupancyTypes"
                                onChange={(e) =>
                                  handleNewMediaMetadata(
                                    index,
                                    "tag",
                                    e.target.value
                                  )
                                }
                                placeholder="Tag"
                                className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                              />
                              <datalist id="occupancyTypes">
                                {propertyRooms
                                  .map((type, idx) => (
                                    <option key={idx} value={type.name} />
                                  ))}
                              </datalist>
                            </div>
                            <input
                              type="number"
                              value={media.order === null ? "" : media.order}
                              onChange={(e) =>
                                handleNewMediaMetadata(
                                  index,
                                  "order",
                                  e.target.value === ""
                                    ? null
                                    : Number(e.target.value)
                                )
                              }
                              placeholder="Order"
                              className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                            />
                            <textarea
                              value={media.description || ""}
                              onChange={(e) =>
                                handleNewMediaMetadata(
                                  index,
                                  "description",
                                  e.target.value
                                )
                              }
                              placeholder="Description"
                              rows={2}
                              className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveNewMedia(index)}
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

                    {/* Save New Media Button */}
                    <div className="mt-6 flex justify-end">
                      <button
                        type="button"
                        onClick={handleSaveNewMedia}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#5F259F] hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        disabled={loading || newMediaItems.length === 0}
                      >
                        {loading ? "Saving..." : "Save New Media"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Media Management Section */}
            <div className="bg-card rounded-lg shadow-lg p-6 mb-8">
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Manage Media
                </h2>

                {propertyMedia.length === 0 ? (
                  <p className="text-gray-500">
                    No media available for this property.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {propertyMedia.map((media, index) => (
                        <div key={index} className="relative">
                          <div className="aspect-w-16 aspect-h-9 rounded-lg overflow-hidden">
                            {media.type === property_image_type.IMAGE && (
                              <img
                                src={media.url}
                                alt={
                                  media.title || `Property image ${index + 1}`
                                }
                                className="rounded-lg object-cover h-32 w-full"
                              />
                            )}
                            {media.type === property_image_type.VIDEO && (
                              <video
                                src={media.url}
                                alt={
                                  media.title || `Property video ${index + 1}`
                                }
                                className="rounded-lg object-cover h-32 w-full"
                                controls
                              />
                            )}
                          </div>

                          <div className="mt-2 space-y-2">
                            <input
                              type="text"
                              value={media.title || ""}
                              onChange={(e) =>
                                handleMediaMetadata(
                                  index,
                                  "title",
                                  e.target.value
                                )
                              }
                              placeholder="Title"
                              className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                            />
                            <div>
                              <input
                                type="text"
                                value={media.tag || ""}
                                list="occupancyTypes"
                                onChange={(e) =>
                                  handleMediaMetadata(
                                    index,
                                    "tag",
                                    e.target.value
                                  )
                                }
                                placeholder="Tag"
                                className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                              />
                              <datalist id="occupancyTypes">
                                {propertyRooms
                                  .map((type, idx) => (
                                    <option key={idx} value={type.name} />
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
                                  e.target.value === ""
                                    ? null
                                    : Number(e.target.value)
                                )
                              }
                              placeholder="Order"
                              className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                            />
                            <textarea
                              value={media.description || ""}
                              onChange={(e) =>
                                handleMediaMetadata(
                                  index,
                                  "description",
                                  e.target.value
                                )
                              }
                              placeholder="Description"
                              rows={2}
                              className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveMedia(index, media.id)}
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

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleUpdateMedia}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#5F259F] hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        disabled={loading}
                      >
                        {loading ? "Updating..." : "Update Media"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
