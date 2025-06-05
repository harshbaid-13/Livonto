"use client";

import { apiService } from "auth/services/apiService";
import { useState, useEffect } from "react";
import { Loader } from "ui";
import Link from "next/link";

export default function DashboardHome({ username, name, role }) {
  const [stats, setStats] = useState({
    totalAvailableProperties: 0,
    totalPendingApprovalProperties: 0,
    todaysVisits: 0,
    totalVisits: 0,
  });
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visits, setVisits] = useState([]);

  // const fetchProperties = async () => {
  //   setLoading(true);
  //   try {
  //     const response = await apiService({
  //       url: "/property/role-based",
  //       method: "GET",
  //     });

  //     if (response.error) {
  //       console.log("Error fetching properties:", response.error);
  //       return;
  //     }
      
  //     setProperties(response.data?.data?.properties || []);
  //   } catch (error) {
  //     console.log("Error fetching properties:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const fetchVisits = async () => {
  //   setLoading(true);
  //   try {
  //     const response = await apiService({
  //       url: "/visit/all",
  //       method: "GET",
  //     });

  //     if (response.error) {
  //       console.log("Error fetching visits:", response.error);
  //       return;
  //     }

  //     setVisits(response?.data?.data || []);
  //   } catch (error) {
  //     console.log("Error fetching visits:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

    const getDashboardInfo = async () => {
      setLoading(true);
      try{
      const response = await apiService({
        url: "/property/dashboard-info",
        method: "GET",
      });
      if(response.error){
        console.log("Error fetching dashboard info:", response.error);
        return;
      }
      setStats(response.data?.data);
      
    } catch (error) {
      console.log("Error fetching dashboard info:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    getDashboardInfo();
  }, []);
  if (loading) return <Loader/>;
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">
            Welcome back, {name || username || role}
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your properties today
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Link href="/all-property">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold mb-2">Properties</h3>
            <p className="text-3xl font-bold text-[#5F259F]">
              {stats.totalAvailableProperties}
            </p>
            <p className="text-gray-500 mt-2">number of properties are available.</p>
          </div>
          </Link>
          {/* <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold mb-2">Pending Approval</h3>
            <p className="text-3xl font-bold text-[#5F259F]">
              {stats.totalPendingApprovalProperties}
            </p>
            <p className="text-gray-500 mt-2">properties are awaiting approval.</p>
          </div> */}
          <Link href="/all-property">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold mb-2">Visits</h3>
            <p className="text-3xl font-bold text-[#5F259F]">
              {stats.totalVisits}
            </p>
            <p className="text-gray-500 mt-2">number of people have visited your property.</p>
          </div>
          </Link>
          <Link href="/all-property">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold mb-2">Today's Visits</h3>
            <p className="text-3xl font-bold text-[#5F259F]">
              {stats.todaysVisits}
            </p>
            <p className="text-gray-500 mt-2">number of people are visiting your property.</p>
          </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
