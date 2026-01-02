"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiService } from "auth/services/apiService";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";
import { user_role, Loader } from "ui";
import toast from "react-hot-toast";

export default function ApplyProperty() {
  const disabled = true
  const { user, isLoading } = useProtectedRoute([user_role.PROPERTY_OWNER]);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (user?.profile && !user?.isComplete) {
      toast.error(
        "Please complete your profile before applying for a property"
      );
      router.push("/my-profile");
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    console.log(formData);
    try {
      const response = await apiService({
        url: "/property/create",
        method: "POST",
        data: formData,
      });

      if (response.error) {
        console.log("Error creating property:", response.error);
        return;
      }

      router.push("/all-property");
    } catch (error) {
      console.log("Error creating property:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (disabled) return <div className="min-h-screen text-4xl font-bold text-[#5F259F] flex items-center justify-center">
        THE PAGE IS UNDER CONSTRUCTION
  </div>
  if (isLoading || loading) return <Loader/>
  // return (
  //   <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
  //     <div className="max-w-2xl mx-auto px-4">
  //       <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
  //         Apply Property
  //       </h1>

  //       <form onSubmit={handleSubmit} className="space-y-6">
  //         <div>
  //           <label
  //             htmlFor="name"
  //             className="block text-sm font-medium text-gray-700 dark:text-gray-200"
  //           >
  //             Property Name *
  //           </label>
  //           <input
  //             type="text"
  //             id="name"
  //             name="name"
  //             value={formData.name}
  //             onChange={handleChange}
  //             required
  //             className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
  //           />
  //         </div>
  //         <div>
  //           <label
  //             htmlFor="city"
  //             className="block text-sm font-medium text-gray-700 dark:text-gray-200"
  //           >
  //             City *
  //           </label>
  //           <input
  //             type="text"
  //             id="city"
  //             name="city"
  //             value={formData.city}
  //             onChange={handleChange}
  //             required
  //             className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
  //           />
  //         </div>
  //         <div>
  //           <label
  //             htmlFor="address"
  //             className="block text-sm font-medium text-gray-700 dark:text-gray-200"
  //           >
  //             Address *
  //           </label>
  //           <textarea
  //             type="text"
  //             id="address"
  //             name="address"
  //             rows={2}
  //             value={formData.address}
  //             onChange={handleChange}
  //             required
  //             className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
  //           />
  //         </div>
         

  //         <div>
  //           <label
  //             htmlFor="description"
  //             className="block text-sm font-medium text-gray-700 dark:text-gray-200"
  //           >
  //             Description
  //           </label>
  //           <textarea
  //             id="description"
  //             name="description"
  //             value={formData.description}
  //             onChange={handleChange}
  //             rows={4}
  //             className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
  //           />
  //         </div>

  //         <button
  //           type="submit"
  //           disabled={loading}
  //           className="w-full px-4 py-2 text-white bg-[#5F259F] hover:bg-[#4a1d7a] rounded-md font-medium transition-colors duration-300 disabled:opacity-50"
  //         >
  //           {loading ? "Submitting..." : "Submit Property"}
  //         </button>
  //       </form>
  //     </div>
  //   </div>
  // );
}
