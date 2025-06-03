"use client";

import { useState, useEffect } from "react";
import { apiService } from "auth/services/apiService";
import { Pencil } from "lucide-react";
import { visit_status, user_role } from "ui/lib/enums";
import { useRouter } from "next/navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../accordion";
import React from "react";
import toast from "react-hot-toast";
import { Loader } from "./Loader";
import Image from "next/image";
import Link from "next/link";
import ContactCard from "./ContactCard";

function Visits({ role }) {
  const router = useRouter();
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [reason, setReason] = useState("");
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [users, setUsers] = useState([]);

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

  const fetchUsers = async () => {
    try {
      const response = await apiService({
        url: "/profile/all?roles=EMPLOYEE",
        method: "GET",
      });

      if (response.error) {
        console.log("Error fetching users:", response.error);
        return;
      }
      console.log(response.data?.data);

      setUsers(response.data?.data || []);
    } catch (error) {
      console.log("Error fetching users:", error);
    }
  };

  useEffect(() => {
    if (role !== user_role.USER && role !== user_role.EMPLOYEE) {
      fetchUsers();
    }
    fetchVisits();
  }, []);

  const openModal = (visit) => {
    setSelectedVisit(visit);
    // setNewStatus(visit.status);
    setIsModalOpen(true);
  };

  const handleStatusChange = async () => {
    setIsModalOpen(false);
    try {
      const response = await apiService({
        url: `/visit/update/${selectedVisit.id}`,
        method: "PUT",
        data: { status: newStatus, feedback: reason },
      });
      console.log(response);

      if (response.data.status === "success") {
        toast.success("Visit status updated successfully");
        setReason("");
        setNewStatus("");
        fetchVisits();
      } else {
        toast.error(response.error?.message || "Failed to update visit status");
        setReason("");
        setNewStatus("");
        console.log("Error updating visit status:", response.error);
        return;
      }
    } catch (error) {
      console.log("Error updating visit status:", error);
    }
  };

  const openCancelModal = (visit) => {
    setSelectedVisit(visit);
    setCancelReason("");
    setIsCancelModalOpen(true);
  };

  const handleCancelVisit = async () => {
    setIsCancelModalOpen(false);
    try {
      const response = await apiService({
        url: `/visit/update/${selectedVisit.id}`,
        method: "PUT",
        data: { status: "CANCELLED", feedback: cancelReason },
      });

      if (response.data?.status === "success") {
        toast.success("Visit cancelled successfully");
      } else {
        toast.error("Failed to cancel visit");
      }

      fetchVisits();
    } catch (error) {
      console.log("Error canceling visit:", error);
      toast.error("An error occurred while cancelling visit");
    }
  };

  const updateEmployee = async (visitId, employeeId, scheduledAt, dialogId) => {
    try {
      const response = await apiService({
        url: `/visit/assign-employee/${visitId}`,
        method: "PUT",
        data: {
          employeeId,
          scheduledAt,
        },
      });

      if (response.error) {
        console.log("Error updating visit employee:", response.error);
        return;
      }

      document.getElementById(dialogId).close();
      fetchVisits();
    } catch (error) {
      console.log("Error updating visit employee:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#1a1325] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          Your Visits
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-[#3e2c5f]">
            <thead className="bg-gray-50 dark:bg-[#3e2c5f]">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                >
                  Property Name
                </th>
                {user_role.USER != role && (
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    User Info
                  </th>
                )}
                {user_role.MANAGER != role && (
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Manager Info
                  </th>
                )}
                {user_role.EMPLOYEE != role && (
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Employee Info
                  </th>
                )}
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                >
                  Status
                </th>
                {/* <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                >
                  Cancel Visit
                </th> */}
                {role === user_role.USER && (
                  <>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      Cancel Visit
                    </th>
                    {/* <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      Book Now
                    </th> */}
                  </>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={8}>
                    <Loader />
                  </td>
                </tr>
              ) : !Array.isArray(visits) || visits.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    No Visits Available
                  </td>
                </tr>
              ) : (
                visits.map((visit) => (
                  <React.Fragment key={visit.id}>
                    <tr className="border-none">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        <Link
                          href={`https://${process.env.NEXT_PUBLIC_URL}/search-results/${visit.propertyId}`}
                          target="_blank"
                        >
                          {visit?.property?.name}
                        </Link>
                      </td>
                      {console.log(visit?.user)}
                      
                      {user_role.USER != role && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <ContactCard
                            name={
                              visit?.user?.name ||
                              visit?.user?.username ||
                              "Not Assigned"
                            }
                            email={visit?.user?.email}
                            image={visit?.user?.profileImage || "/employee.jpg"}
                            phone={visit?.user?.phone}
                            userId={visit?.user?.id}
                          />
                        </td>
                      )}
                      {user_role.MANAGER != role && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          <ContactCard
                            name={
                              visit?.manager?.name ||
                              visit?.manager?.username ||
                              "Not Assigned"
                            }
                            email={visit?.manager?.email}
                            image={
                              visit?.manager?.profileImage || "/manager.jpg"
                            }
                            phone={visit?.manager?.phone}
                            userId={visit?.manager?.id}
                          />
                        </td>
                      )}
                      {user_role.EMPLOYEE != role && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex">
                            {visit?.employee ? (
                              <ContactCard
                                name={
                                  visit?.employee?.name ||
                                  visit?.employee?.username ||
                                  "Not Assigned"
                                }
                                email={visit?.employee?.email}
                                image={
                                  visit?.employee?.profileImage || "/employee.jpg"
                                }
                                phone={visit?.employee?.phone}
                                userId={visit?.employee?.id}
                              />
                            ) : (
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                Not Assigned
                              </span>
                            )}
                            {(role === user_role.MANAGER ||
                              role === user_role.ADMIN) && (
                              <Pencil
                                onClick={() => {
                                  document
                                    .getElementById(
                                      `employeeDialog-${visit.id}`
                                    )
                                    .showModal();
                                }}
                                className="h-4 w-4 ml-3 cursor-pointer text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors duration-200"
                              />
                            )}
                            <dialog
                              id={`employeeDialog-${visit.id}`}
                              className="rounded-lg p-6 shadow-xl backdrop:bg-black/50 max-w-sm w-full"
                            >
                              <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-gray-900">
                                  Change Employee
                                </h3>
                                <div className="space-y-2">
                                  <label className="block text-sm font-medium text-gray-700">
                                    Select Employee{" "}
                                    <span className="text-red-500">*</span>
                                  </label>
                                  <select
                                    required
                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                    onInvalid={(e) =>
                                      e.target.setCustomValidity("")
                                    }
                                  >
                                    <option value="">Select an employee</option>
                                    {users
                                      .filter(
                                        (user) =>
                                          user.role === user_role.EMPLOYEE
                                      )
                                      .map((user) => (
                                        <option key={user.id} value={user.id}>
                                          {user.username} ({user.name})
                                        </option>
                                      ))}
                                  </select>
                                  <span className="hidden text-sm text-red-500 mt-1">
                                    This field is required
                                  </span>
                                </div>
                                <div className="space-y-2">
                                  <label className="block text-sm font-medium text-gray-700">
                                    Select Date{" "}
                                    <span className="text-red-500">*</span>
                                  </label>
                                  <input
                                    type="date"
                                    required
                                    min={new Date().toISOString().split("T")[0]}
                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                    onInvalid={(e) =>
                                      e.target.setCustomValidity("")
                                    }
                                  />
                                  <span className="hidden text-sm text-red-500 mt-1">
                                    This field is required
                                  </span>
                                </div>
                                <div className="space-y-2">
                                  <label className="block text-sm font-medium text-gray-700">
                                    Select Time{" "}
                                    <span className="text-red-500">*</span>
                                  </label>
                                  <input
                                    type="time"
                                    required
                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                    onInvalid={(e) =>
                                      e.target.setCustomValidity("")
                                    }
                                  />
                                  <span className="hidden text-sm text-red-500 mt-1">
                                    This field is required
                                  </span>
                                </div>
                                <div className="flex justify-end gap-3">
                                  <button
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                    onClick={() =>
                                      document
                                        .getElementById(
                                          `employeeDialog-${visit.id}`
                                        )
                                        .close()
                                    }
                                  >
                                    Close
                                  </button>
                                  <button
                                    className="px-4 py-2 text-sm font-medium text-white bg-[#5F259F] rounded-md hover:bg-[#4a1d7a]"
                                    onClick={(e) => {
                                      const dialog = document.getElementById(
                                        `employeeDialog-${visit.id}`
                                      );
                                      const employeeSelect =
                                        dialog.querySelector("select");
                                      const dateInput =
                                        dialog.querySelector(
                                          "input[type='date']"
                                        );
                                      const timeInput =
                                        dialog.querySelector(
                                          "input[type='time']"
                                        );

                                      // Reset previous error messages
                                      dialog
                                        .querySelectorAll(".text-red-500")
                                        .forEach((span) => {
                                          span.classList.add("hidden");
                                        });

                                      // Show error messages for empty fields
                                      let hasError = false;
                                      if (!employeeSelect.value) {
                                        employeeSelect.nextElementSibling.classList.remove(
                                          "hidden"
                                        );
                                        hasError = true;
                                      }
                                      if (!dateInput.value) {
                                        dateInput.nextElementSibling.classList.remove(
                                          "hidden"
                                        );
                                        hasError = true;
                                      }
                                      if (!timeInput.value) {
                                        timeInput.nextElementSibling.classList.remove(
                                          "hidden"
                                        );
                                        hasError = true;
                                      }

                                      if (hasError) return;

                                      const scheduledAt = `${dateInput.value}T${timeInput.value}`;
                                      const scheduledDate = new Date(
                                        scheduledAt
                                      );

                                      if (scheduledDate <= new Date()) {
                                        alert(
                                          "Please select a future date and time"
                                        );
                                        return;
                                      }

                                      updateEmployee(
                                        visit.id,
                                        employeeSelect.value,
                                        scheduledAt,
                                        `employeeDialog-${visit.id}`
                                      );
                                    }}
                                  >
                                    Add
                                  </button>
                                </div>
                              </div>
                            </dialog>
                          </div>
                        </td>
                      )}
                      {role === user_role.MANAGER ||
                      role === user_role.EMPLOYEE ||
                      role === user_role.ADMIN ? (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                visit.status === "Completed"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                  : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                              }`}
                            >
                              {visit.status}
                            </span>
                            <Pencil
                              onClick={() => openModal(visit)}
                              className="h-4 w-4 ml-3 cursor-pointer text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors duration-200"
                            />
                          </div>
                        </td>
                      ) : (
                        <td>
                          <div className="flex items-center">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                visit.status === "Completed"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                  : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                              }`}
                            >
                              {visit.status}
                            </span>
                          </div>
                        </td>
                      )}
                      {/* <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => openCancelModal(visit)}
                          disabled={
                            visit.status === visit_status.CANCELLED ||
                            visit.status === visit_status.COMPLETED ||
                            visit.status === visit_status.BOOKED
                          }
                          className={`${
                            visit.status === visit_status.CANCELLED ||
                            visit.status === visit_status.COMPLETED ||
                            visit.status === visit_status.BOOKED
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-red-600 hover:bg-red-700"
                          } text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] focus:ring-opacity-50`}
                        >
                          Cancel Visit
                        </button>
                      </td> */}
                      {role === user_role.USER && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => openCancelModal(visit)}
                              disabled={
                                visit.status === visit_status.CANCELLED ||
                                visit.status === visit_status.COMPLETED ||
                                visit.status === visit_status.BOOKED
                              }
                              className={`${
                                visit.status === visit_status.CANCELLED ||
                                visit.status === visit_status.COMPLETED ||
                                visit.status === visit_status.BOOKED
                                  ? "bg-gray-400 cursor-not-allowed"
                                  : "bg-red-600 hover:bg-red-700"
                              } text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] focus:ring-opacity-50`}
                            >
                              Cancel Visit
                            </button>
                          </td>
                          {/* <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() =>
                                router.push(
                                  `/book-property?propertyId=${visit.property.id}&visitId=${visit.id}`
                                )
                              }
                              disabled={visit.status !== visit_status.COMPLETED}
                              className={`${
                                visit.status !== visit_status.COMPLETED
                                  ? "bg-gray-400 cursor-not-allowed"
                                  : "bg-[#5F259F] hover:bg-[#4a1d7a]"
                              } text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] focus:ring-opacity-50`}
                            >
                              {visit.status === visit_status.BOOKED
                                ? "Booked"
                                : "Book Now"}
                            </button>
                          </td> */}
                        </>
                      )}
                    </tr>
                    <tr className="border-none">
                      <td colSpan="8" className="p-0">
                        <Accordion
                          type="single"
                          collapsible
                          className="border-0"
                        >
                          <AccordionItem
                            value={`feedback-${visit.id}`}
                            className="border-0"
                          >
                            <AccordionTrigger className="px-6 py-2 text-sm text-gray-500 hover:no-underline">
                              View Feedback
                            </AccordionTrigger>
                            <AccordionContent className="px-6 py-2 text-sm text-gray-600 border-b border-gray-200 dark:border-gray-700">
                              {visit.userFeedbacks.length === 0 &&
                              visit.managerFeedbacks.length === 0 &&
                              visit.employeeFeedbacks.length === 0 ? (
                                <div className="text-gray-500 italic">
                                  No feedback available
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  {[
                                    ...visit.userFeedbacks.map((f) => ({
                                      ...f,
                                      role: user_role.USER,
                                    })),
                                    ...visit.managerFeedbacks.map((f) => ({
                                      ...f,
                                      role: user_role.MANAGER,
                                    })),
                                    ...visit.employeeFeedbacks.map((f) => ({
                                      ...f,
                                      role: user_role.EMPLOYEE,
                                    })),
                                  ]
                                    .sort(
                                      (a, b) =>
                                        new Date(a.timestamp) -
                                        new Date(b.timestamp)
                                    )
                                    .map((feedback, index) => (
                                      <div
                                        key={index}
                                        className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-2"
                                      >
                                        <div className="flex items-center gap-2">
                                          <span
                                            className={`px-2 py-1 text-xs font-semibold rounded-full
                                          ${
                                            feedback.role === user_role.MANAGER
                                              ? "bg-blue-100 text-blue-800"
                                              : feedback.role ===
                                                  user_role.EMPLOYEE
                                                ? "bg-green-100 text-green-800"
                                                : "bg-purple-100 text-purple-800"
                                          }`}
                                          >
                                            {feedback.role}
                                          </span>
                                          <span className="text-xs text-gray-500">
                                            {new Date(
                                              feedback.timestamp
                                            ).toLocaleString()}
                                          </span>
                                          {feedback.status && (
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                              {feedback.status}
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-sm">
                                          {feedback.feedback}
                                        </p>
                                      </div>
                                    ))}
                                </div>
                              )}
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      </td>
                    </tr>
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-96">
            <h2 className="text-lg font-semibold mb-4">Edit Status</h2>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason for status change"
              required
              className="w-full h-24 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full mt-2 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select a status</option>
              {Object.values(visit_status).map((status) =>
                selectedVisit.status === status ? (
                  <option key={status} value={status} disabled>
                    {status}
                  </option>
                ) : (
                  <option key={status} value={status}>
                    {status}
                  </option>
                )
              )}
            </select>
            <div className="flex justify-end mt-4">
              <button
                onClick={handleStatusChange}
                disabled={!reason}
                className={`bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 ${
                  !reason ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                Submit
              </button>
              <button
                onClick={() => setIsModalOpen(false)}
                className="ml-2 bg-gray-300 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {isCancelModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-96">
            <h2 className="text-lg font-semibold mb-4">Cancel Visit</h2>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancellation"
              required
              className="w-full h-24 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            <div className="flex justify-end mt-4">
              <button
                onClick={handleCancelVisit}
                disabled={!cancelReason}
                className={`bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 ${
                  !cancelReason ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                Submit
              </button>
              <button
                onClick={() => setIsCancelModalOpen(false)}
                className="ml-2 bg-gray-300 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { Visits }