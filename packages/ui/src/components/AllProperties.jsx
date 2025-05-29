"use client";
import { useState, useEffect } from "react";
import { property_status, user_role } from "ui/lib/enums";
import { apiService } from "auth/services/apiService";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader } from "./Loader";

function AllProperties({ role }) {
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedManager, setSelectedManager] = useState();
  const [selectedOwner, setSelectedOwner] = useState();
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const fetchUsers = async () => {
    // setLoading(true);
    try {
      const response = await apiService({
        url: "profile/all?roles=MANAGER&roles=PROPERTY_OWNER&roles=ADMIN",
        method: "GET",
      });

      if (response.error) {
        console.log("Error fetching role:", response.error);
        return;
      }

      setUsers(response.data?.data || []);
    } catch (error) {
      console.log("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [selectedManager, selectedOwner]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const response = await apiService({
        url: "/property/all",
        method: "GET",
        params: { status: selectedStatus },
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
  const updateManagerOrOwner = async (
    propertyId,
    managerId,
    ownerId,
    dialogId
  ) => {
    try {
      const response = await apiService({
        url: `/property/update/${propertyId}`,
        method: "PUT",
        data: { managerId, ownerId },
      });

      if (response.error) {
        console.log(
          "Error updating property manager or owner:",
          response.error
        );
        return;
      }
      await fetchProperties();
      // Close the dialog on successful update
      document.getElementById(dialogId).close();
    } catch (error) {
      console.log("Error updating property manager or owner:", error);
    }
  };
  useEffect(() => {
    fetchProperties();
  }, [selectedStatus]);

  const deleteProperty = async (propertyId) => {
    try {
      const response = await apiService({
        url: `/property/delete/${propertyId}`,
        method: "DELETE",
      });

      if (response.error) {
        console.log("Error deleting property:", response.error);
        return;
      }

      // Refresh the properties list after successful deletion
      setProperties((prevProperties) =>
        prevProperties.filter((property) => property.id !== propertyId)
      );
    } catch (error) {
      console.log("Error deleting property:", error);
    }
  };

  const updatePropertyStatus = async (propertyId, newStatus) => {
    setLoading(true);
    try {
      const response = await apiService({
        url: `/property/update/${propertyId}`,
        method: "PUT",
        data: { status: newStatus },
      });

      if (response.error) {
        console.log("Error updating property status:", response.error);
        return;
      }

      // Optionally, you can handle the response or update the state here
    } catch (error) {
      console.log("Error updating property status:", error);
    } finally {
      fetchProperties();
    }
  };

  

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-accent-foreground mb-8">
          All Properties
        </h1>

        <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Property Name
                </th>
                {role === user_role.ADMIN && (
                  <>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Manager
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Property Owner
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      <div className="flex items-center gap-1">
                        <select
                          value={selectedStatus}
                          onChange={(e) => setSelectedStatus(e.target.value)}
                          className="rounded-md border-gray-300 text-xs"
                        >
                          {Object.values(property_status).map((status) => (
                            <option key={status} value={status}>
                              Status : {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Actions
                    </th>
                  </>
                )}
                {role === user_role.MANAGER && (
                  <>
                    {/* <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Employee
                    </th> */}
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Status
                    </th>
                  </>
                )}
                {role === user_role.PROPERTY_OWNER && (
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-4 text-center text-sm text-gray-500"
                  >
                    <Loader />
                  </td>
                </tr>
              ) : properties.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-4 text-center text-sm text-gray-500"
                  >
                    No data
                  </td>
                </tr>
              ) : (
                properties.map((property) => (
                  <tr key={property.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex flex-col items-start gap-1">
                      <Link
                        href={`/all-property/${property.id}/detail`}
                        className="text-indigo-600 hover:text-indigo-900 text-lg"
                      >
                        {property?.name}
                      </Link>
                      {role === user_role.ADMIN && (
                        <div className="flex gap-2">
                          <Link
                            href={`/all-property/${property.id}/rooms`}
                            className="bg-indigo-600 hover:bg-indigo-900 text-white px-2 py-1 rounded-md"
                          >
                            Rooms
                          </Link>
                          <Link
                            href={`/all-property/${property.id}/media`}
                            className="bg-indigo-600 hover:bg-indigo-900 text-white px-2 py-1 rounded-md"
                          >
                            Media
                          </Link>
                        </div>
                      )}
                    </td>
                    {role === user_role.ADMIN && (
                      <>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <span className="mr-2">
                              {property?.manager?.username ||
                                property?.manager?.name ||
                                "No manager assigned"}
                            </span>
                            <button
                              onClick={() => {
                                setSelectedManager(user_role.MANAGER);
                                document
                                  .getElementById(
                                    `managerDialog-${property.id}`
                                  )
                                  .showModal();
                              }}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-gray-400"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                              </svg>
                            </button>
                          </div>
                          <dialog
                            id={`managerDialog-${property.id}`}
                            className="rounded-lg p-6 shadow-xl backdrop:bg-black/50 max-w-sm w-full"
                          >
                            <div className="space-y-4">
                              <h3 className="text-lg font-semibold text-gray-900">
                                Change Manager
                              </h3>
                              <select className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500">
                                <option value={property?.manager?.id}>{property?.manager?.username}</option>
                                {users
                                  .filter(
                                    (user) =>
                                      user.role === user_role.MANAGER ||
                                      user.role === user_role.ADMIN
                                  )
                                  .map((user) => 
                                    property?.manager?.username !== user.username && (
                                      <option key={user.id} value={user.id}>
                                        {user.username}
                                      </option>
                                    )
                                  )}
                              </select>
                              <div className="flex justify-end gap-3">
                                <button
                                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                  onClick={() =>
                                    document
                                      .getElementById(
                                        `managerDialog-${property.id}`
                                      )
                                      .close()
                                  }
                                >
                                  Close
                                </button>
                                <button
                                  className="px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-black/90"
                                  onClick={() => {
                                    const managerId = document
                                      .getElementById(
                                        `managerDialog-${property.id}`
                                      )
                                      .querySelector("select").value;
                                    updateManagerOrOwner(
                                      property.id,
                                      managerId,
                                      property.owner?.id,
                                      `managerDialog-${property.id}`
                                    );
                                  }}
                                >
                                  Add
                                </button>
                              </div>
                            </div>
                          </dialog>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <span className="mr-2">
                              {property?.owner?.name ||
                                property?.owner?.username ||
                                "No owner assigned"}
                            </span>
                            <button
                              onClick={() => {
                                setSelectedOwner(user_role.PROPERTY_OWNER);
                                document
                                  .getElementById(`ownerDialog-${property.id}`)
                                  .showModal();
                              }}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 ml-2 text-gray-400"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                              </svg>
                            </button>
                          </div>
                          <dialog
                            id={`ownerDialog-${property.id}`}
                            className="rounded-lg p-6 shadow-xl backdrop:bg-black/50 max-w-sm w-full"
                          >
                            <div className="space-y-4">
                              <h3 className="text-lg font-semibold text-gray-900">
                                Change Owner
                              </h3>
                              <select className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500">
                                <option value={property?.owner?.id}>{property?.owner?.username}</option>
                                {users
                                  .filter(
                                    (user) =>
                                      user.role === user_role.PROPERTY_OWNER ||
                                      user.role === user_role.ADMIN
                                  )
                                  .map((user) =>
                                    property?.owner?.username !== user.username && (
                                      <option key={user.id} value={user.id}>
                                        {user.username}
                                      </option>
                                    )
                                  )}
                              </select>
                              <div className="flex justify-end gap-3">
                                <button
                                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                  onClick={() =>
                                    document
                                      .getElementById(
                                        `ownerDialog-${property.id}`
                                      )
                                      .close()
                                  }
                                >
                                  Close
                                </button>
                                <button
                                  className="px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-black/90"
                                  onClick={() => {
                                    const ownerId = document
                                      .getElementById(
                                        `ownerDialog-${property.id}`
                                      )
                                      .querySelector("select").value;
                                    updateManagerOrOwner(
                                      property.id,
                                      property.manager?.id,
                                      ownerId,
                                      `ownerDialog-${property.id}`
                                    );
                                  }}
                                >
                                  Add
                                </button>
                              </div>
                            </div>
                          </dialog>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <select
                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm text-gray-500"
                            value={property.status}
                            onChange={(e) => {
                              const newStatus = e.target.value;
                              updatePropertyStatus(property.id, newStatus);
                            }}
                          >
                            {Object.values(property_status).map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() =>
                              router.push(`/all-property/${property.id}/edit`)
                            }
                            className="text-indigo-600 hover:text-indigo-900 mr-4"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                            </svg>
                          </button>
                          <>
                            <button
                              className="text-red-600 hover:text-red-900"
                              onClick={() => {
                                document
                                  .getElementById(`deleteDialog-${property.id}`)
                                  .showModal();
                              }}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>

                            <dialog
                              id={`deleteDialog-${property.id}`}
                              className="rounded-lg p-6 shadow-xl backdrop:bg-black/50 max-w-sm w-full"
                            >
                              <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-gray-900 break-words">
                                  Confirm Deletion
                                </h3>
                                <p className="text-gray-600 break-words">
                                  Are you sure you want to delete{" "}
                                  {property.name}?
                                </p>

                                <div className="flex flex-wrap justify-end gap-3">
                                  <button
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                    onClick={() =>
                                      document
                                        .getElementById(
                                          `deleteDialog-${property.id}`
                                        )
                                        .close()
                                    }
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                                    onClick={async () => {
                                      await deleteProperty(property.id);
                                      document
                                        .getElementById(
                                          `deleteDialog-${property.id}`
                                        )
                                        .close();
                                    }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </dialog>
                          </>
                        </td>
                      </>
                    )}
                    {role === user_role.MANAGER && (
                      <>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {property?.status}
                        </td>
                      </>
                    )}
                    {role === user_role.PROPERTY_OWNER && (
                      <td>
                        <button
                          className="bg-indigo-600 hover:bg-indigo-900 text-white px-2 py-1 rounded-md"
                          onClick={() =>
                            router.push(`/all-property/${property.id}/rooms`)
                          }
                        >
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export { AllProperties };
