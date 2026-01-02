import { MapPinHouse } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const LocationMap = ({ latitude, longitude, googleMapLocation, address }) => {
  return (
    <div className="w-full h-[400px] rounded-lg overflow-hidden mb-6 relative">
      {/* {typeof latitude === "number" && typeof longitude === "number" ? (
        <iframe
          src={`https://www.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className=""
        ></iframe>
      ) : typeof address === "string" && address.trim() !== "" ? (
        <iframe
          src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-200 rounded-lg">
          <p className="text-gray-500">Map not available</p>
        </div>
      )} */}

      {googleMapLocation && (
        <Link
          href={googleMapLocation}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            src="/maps.png"
            alt=""
            width={1000}
            height={1000}
            className="w-full h-full object-cover blur-sm pointer-events-none select-none"
            draggable={false}
            tabIndex={-1}
            aria-hidden="true"
            unselectable="on"
            style={{ userSelect: "none" }}
            priority
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
            <div className="flex flex-col items-center gap-2">
              <div className="bg-white/90 px-6 py-2 rounded-md shadow-lg font-semibold border border-indigo-200  transition-all">
                <MapPinHouse className="w-12 h-12 text-[#5F259F] dark:text-[#3E2C5F]" />
              </div>
              <div className="pointer-events-auto inline-block px-6 py-2 rounded-md shadow-lg bg-[#5F259F] dark:bg-[#3E2C5F] text-white font-semibold border border-indigo-200 transition-all">
                View on Map
              </div>
            </div>
          </div>
        </Link>
      )}
    </div>
  );
};

export default LocationMap;
