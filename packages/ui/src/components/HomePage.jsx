"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiService } from "auth/services/apiService";
import { user_role } from "ui";

function HomePage() {
  const [stats, setStats] = useState({
    totalProperties: 0,
    totalUsers: 0,
    totalVisits: 0,
  });

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visits, setVisits] = useState([]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const response = await apiService({
        url: "/property/all?status=ALL",
        method: "GET",
      });

      if (response.error) {
        console.log("Error fetching properties:", response.error);
        return;
      }

      setProperties(response.data?.data?.properties || []);
    } catch (error) {
      console.log("Error fetching properties:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVisits = async () => {
    setLoading(true);
    try {
      const response = await apiService({
        url: "/visit/all",
        method: "GET",
      });

      if (response.error) {
        console.log("Error fetching visits:", response.error);
        return;
      }

      setVisits(response?.data?.data || []);
    } catch (error) {
      console.log("Error fetching visits:", error);
    } finally {
      setLoading(false);
    }
  };

  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const { data, error } = await apiService({
        url: `/profile/all?roles=${user_role.EMPLOYEE}&roles=${user_role.MANAGER}&roles=${user_role.PROPERTY_OWNER}&roles=${user_role.ADMIN}`,
        method: "GET",
      });
      if (error) throw error;
      setUsers(data?.data || []);

      if (error) throw error;
      setUsers(data?.data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
    fetchVisits();
    fetchUsers();
  }, []);

  useEffect(() => {
    setStats({
      totalProperties: properties.length,
      totalVisits: visits.length,
      totalUsers: users.length,
    });
  }, [properties, visits]);

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-[#5F259F] mb-8">
          Admin Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold mb-2">Total Properties</h3>
            <p className="text-3xl font-bold text-[#5F259F]">
              {stats.totalProperties}
            </p>
            <p className="text-gray-500 mt-2">Managed properties</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold mb-2">Total Users</h3>
            <p className="text-3xl font-bold text-[#5F259F]">
              {stats.totalUsers}
            </p>
            <p className="text-gray-500 mt-2">Registered users</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold mb-2">Total Visits</h3>
            <p className="text-3xl font-bold text-[#5F259F]">
              {stats.totalVisits}
            </p>
            <p className="text-gray-500 mt-2">Property visits</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export { HomePage }