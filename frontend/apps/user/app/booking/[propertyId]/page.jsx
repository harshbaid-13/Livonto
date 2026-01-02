"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiService } from "auth/services/apiService";
import toast from "react-hot-toast";
import { ArrowLeft } from "lucide-react";

export default function BookingPage() {
  const { propertyId } = useParams();
  const router = useRouter();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [roomSelections, setRoomSelections] = useState({});
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      try {
        const { data, error } = await apiService({
          url: `/property/detail/booking/${propertyId}`,
          method: "GET",
        });
        if (error) {
          toast.error(error.message || "Failed to fetch property");
          router.push("/search-results");
          return;
        }
        setProperty(data.data);
      } catch (err) {
        toast.error("Error loading property");
      } finally {
        setLoading(false);
      }
    };
    if (propertyId) fetchProperty();
  }, [propertyId, router]);

  // Helper function to load Razorpay script
  const loadScript = (src) => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const openRazorpayCheckout = async (booking) => {
    const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
    if (!res) {
      toast.error("Razorpay SDK failed to load");
      return;
    }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: (booking.paidAmount ?? 0) * 100, // in paise
      currency: "INR",
      name: "Livonto",
      description: "PG Room Booking",
      image: "/logo.png",
      order_id: booking.razorpayOrderId,
      handler: async function (response) {
        try {
          const verifyRes = await apiService({
            url: `/booking/verify`,
            method: "POST",
            data: {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            },
          });

          if (verifyRes.data) {
            // Store booking data for success page
            localStorage.setItem('lastBooking', JSON.stringify(booking));
            toast.success("Payment Success! Booking Confirmed.");
            router.push("/success");
          } else {
            toast.error("Payment verification failed.");
          }
        } catch (error) {
          toast.error("Payment verification failed.");
        }
      },
      prefill: {
        name: booking.user.name,
        email: booking.user.email,
        contact: booking.user.phone,
      },
      notes: {
        bookingId: booking.id,
      },
      theme: {
        color: "#5F259F",
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  const handlePayNow = async () => {
    const selectedRooms = Object.entries(roomSelections)
      .filter(([_, qty]) => qty > 0)
      .map(([roomId, qty]) => ({ roomId, quantity: qty }));

    if (selectedRooms.length === 0) {
      toast.error("Please select at least one room");
      return;
    }

    // Validate room availability
    const unavailableRooms = selectedRooms.filter(({ roomId, quantity }) => {
      const room = property.rooms.find(r => r.id === roomId);
      return room && quantity > room.numberOfAvailableRooms;
    });

    if (unavailableRooms.length > 0) {
      toast.error("Some selected rooms are no longer available. Please refresh and try again.");
      return;
    }

    setProcessingPayment(true);
    try {
      const bookingData = {
        rooms: selectedRooms,
        ...(couponApplied && { couponCode: coupon }),
      };

      const { data, error } = await apiService({
        url: "/booking/create",
        method: "POST",
        data: bookingData,
      });

      if (error) {
        toast.error(error.message || "Failed to create booking");
        return;
      }

      if (data.status === "success" && data.data?.booking) {
        await openRazorpayCheckout(data.data.booking);
      } else {
        toast.error("Failed to create booking");
      }
    } catch (err) {
      toast.error("Failed to process payment");
    } finally {
      setProcessingPayment(false);
    }
  };

  // Placeholder for room selection logic
  // Placeholder for coupon logic
  // Placeholder for total calculation

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#1a1325]">
        <div className="text-lg font-semibold">Loading...</div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#1a1325]">
        <div className="text-lg font-semibold">Property not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#1a1325] py-8 px-4 max-w-2xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-[#5F259F] dark:text-[#d8b4ff] mb-6 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Property
      </button>

      <h1 className="text-2xl md:text-3xl font-bold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">
        Book Rooms at {property.name}
      </h1>
      <div className="mb-6">
        <div className="text-gray-700 dark:text-gray-300 mb-2">
          {property.address}, {property.city} {property.pinCode}
        </div>
        <div className="text-gray-500 dark:text-gray-400 text-sm">
          {property.description}
        </div>
      </div>
      {/* Room selection section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Select Room(s)</h2>
        <div className="space-y-4">
          {property.rooms && property.rooms.length > 0 ? (
            property.rooms.map((room) => (
              <div key={room.id} className="flex flex-col md:flex-row md:items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">{room.occupancyType.replace("_", " ")}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">Rent: ₹{room.rent} / month</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{room.numberOfAvailableRooms} out of {room.numberOfRooms} rooms available</div>
                </div>
                <div className="flex items-center mt-2 md:mt-0 gap-2">
                  <label htmlFor={`room-${room.id}`} className="text-sm mr-2">Qty:</label>
                  <input
                    id={`room-${room.id}`}
                    type="number"
                    min={0}
                    max={room.numberOfAvailableRooms}
                    value={roomSelections[room.id] || 0}
                    onChange={e => {
                      const qty = Math.max(0, Math.min(room.numberOfAvailableRooms, Number(e.target.value)));
                      setRoomSelections(prev => ({ ...prev, [room.id]: qty }));
                    }}
                    className="w-16 px-2 py-1 border rounded-md focus:ring-2 focus:ring-[#5F259F] focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="text-gray-500">No rooms available.</div>
          )}
        </div>
      </div>
      {/* Coupon section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Coupon Code</h2>
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={coupon}
            onChange={e => setCoupon(e.target.value)}
            placeholder="Enter coupon code"
            className="flex-1 px-4 py-2 border rounded-md focus:ring-2 focus:ring-[#5F259F] focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            disabled={couponApplied}
          />
          {couponApplied ? (
            <button
              onClick={() => {
                setCoupon("");
                setCouponApplied(false);
                setDiscount(0);
              }}
              className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
            >
              Remove
            </button>
          ) : (
            <button
              onClick={async () => {
                if (!coupon) return;
                setApplyingCoupon(true);
                try {
                  const { data, error } = await apiService({
                    url: "/booking/validate-coupon",
                    method: "POST",
                    data: { couponCode: coupon },
                  });
                  if (error || data.status !== "success") {
                    toast.error(data?.message || error?.message || "Invalid coupon");
                  } else {
                    setDiscount(data.data || 0);
                    setCouponApplied(true);
                    toast.success("Coupon applied!");
                  }
                } catch (err) {
                  toast.error("Failed to validate coupon");
                } finally {
                  setApplyingCoupon(false);
                }
              }}
              className="px-4 py-2 bg-[#5F259F] text-white rounded-md hover:bg-[#4a1d7a] transition-colors"
              disabled={applyingCoupon || !coupon}
            >
              {applyingCoupon ? "Applying..." : "Apply"}
            </button>
          )}
        </div>
      </div>
      {/* Total section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Total Amount</h2>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">
          ₹{
            (Object.entries(roomSelections).reduce((sum, [roomId, qty]) => {
              const room = property.rooms.find(r => r.id === roomId);
              return sum + (room ? Number(room.rent) * Number(qty) : 0);
            }, 0) - discount).toLocaleString("en-IN")
          }
        </div>
        {discount > 0 && (
          <div className="text-green-600 dark:text-green-400 text-sm mt-1">Discount applied: -₹{discount}</div>
        )}
      </div>
      {/* PAY NOW button */}
      <button
        onClick={handlePayNow}
        className="w-full py-3 bg-[#5F259F] text-white rounded-md text-lg font-semibold hover:bg-[#4a1d7a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={Object.values(roomSelections).every(qty => !qty) || loading || processingPayment}
      >
        {processingPayment ? "Processing..." : "PAY NOW"}
      </button>
    </div>
  );
} 