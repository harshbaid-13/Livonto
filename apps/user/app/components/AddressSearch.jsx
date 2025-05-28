"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { apiService } from "auth/services/apiService";
import { LoaderCircle } from "lucide-react";
import { cn } from "ui/lib/utils";

const AddressSearch = ({
  onSelect,
  onInputChange,
  className,
  placeholder = "Search by address...",
  initialValue = "",
  currentFilters = {},
}) => {
  const [query, setQuery] = useState(initialValue);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const router = useRouter();

  // Update query if initialValue changes
  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  // Debounce function
  const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  // Search function
  const searchAddresses = async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiService({
        url: "/property/address-search",
        method: "GET",
        params: {
          searchTerm: searchQuery,
          ...currentFilters,
        },
      });

      if (response.error) {
        throw new Error(response.error);
      }

      setResults(response.data?.data || []);
    } catch (err) {
      setError("Failed to fetch addresses");
      console.error("Search error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search
  const debouncedSearch = debounce(searchAddresses, 300);

  // Handle input change
  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);

    // Notify parent component about the change
    if (onInputChange) {
      onInputChange(value);
    }

    debouncedSearch(value);
    setShowDropdown(value.trim().length > 0);
  };

  // Handle selection
  const handleSelect = (property) => {
    setQuery(property.address);
    setResults([]);
    setShowDropdown(false);
    if (onSelect) {
      onSelect(property);
    }
  };

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Highlight matching text
  const highlightMatch = (text, query) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, "gi");
    return text.split(regex).map((part, i) =>
      regex.test(part) ? (
        <span key={i} className="bg-yellow-200 dark:bg-yellow-800">
          {part}
        </span>
      ) : (
        part
      )
    );
  };
  return (
    <div className={cn("relative", className)}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => query.trim() && setShowDropdown(true)}
          placeholder={placeholder}
          className="w-full px-4 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600 dark:placeholder-gray-400"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <LoaderCircle className="w-5 h-5 animate-spin text-[#5F259F]" />
          </div>
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && query.trim() && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border rounded-md shadow-lg max-h-60 overflow-y-auto"
        >
          {error ? (
            <div className="p-4 text-red-500 text-sm">{error}</div>
          ) : results.length > 0 ? (
            <ul>
              {results.map((property) => (
                <li
                  key={property.id}
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                  onClick={() => handleSelect(property)}
                >
                  <div className="font-medium text-gray-900 dark:text-white">
                    {highlightMatch(property.name, query)}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {highlightMatch(property.address, query)}
                  </div>
                </li>
              ))}
            </ul>
          ) : !loading ? (
            <div className="p-4 text-gray-500 text-sm">No results found</div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default AddressSearch;
