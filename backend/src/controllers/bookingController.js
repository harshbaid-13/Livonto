import {
  PrismaClient,
  booking_status,
  payment_status,
  user_role,
  visit_status,
} from "@prisma/client";
import Razorpay from "razorpay";
import crypto from "crypto";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const prisma = new PrismaClient();

/**
 * @desc Create a new booking
 * @route POST /bookings
 * @access Private
 */
// const createBooking = async (req, res) => {
//   try {
//     const { rooms, couponCode } = req.body;
//     const { role, id: userId } = req.user;

//     // Validate and check room availability
//     const roomAvailability = await Promise.all(
//       rooms.map(async (room) => {
//         const dbRoom = await prisma.room.findUnique({
//           where: { id: room.roomId },
//         });

//         if (!dbRoom) {
//           console.log(`Room ${room.roomId} not found`);
//           throw new Error(`Room ${room.roomId} not found`);
//         }

//         if (dbRoom.numberOfAvailableRooms < room.quantity) {
//           console.log(`Not enough rooms available for ${dbRoom.id}`);
//           throw new Error(
//             `Not enough rooms available for ${dbRoom.occupancyType} Occupancy (No. of beds: ${dbRoom.numberOfBeds})`
//           );
//         }

//         return {
//           ...room,
//           currentAvailability: dbRoom.numberOfAvailableRooms,
//           rent: dbRoom.rent,
//         };
//       })
//     );

//     // Calculate total payment amount
//     const paymentAmount = roomAvailability.reduce(
//       (total, room) => total + Number(room.rent) * room.quantity,
//       0
//     );

//     // Check if coupon code is valid
//     const coupon = await validateCouponCodeInternal(couponCode, userId);
//     if (coupon.status === "error") {
//       return res.status(400).json({
//         status: "error",
//         message: coupon.message,
//       });
//     }
//     let paidAmount = paymentAmount;
//     if (coupon.status === "success") {
//       paidAmount = paymentAmount - coupon.data.discount;
//     }

//     // Create booking with transaction
//     const booking = await prisma.$transaction(async (prisma) => {
//       // Create booking
//       const newBooking = await prisma.booking.create({
//         data: {
//           paymentAmount,
//           discountAmount:
//             coupon.status === "success"
//               ? coupon.data.discount
//               : 0,
//           paidAmount,
//           status: booking_status.PENDING_CONFIRMATION,
//           validity: null,
//           property: {
//             connect: {
//               id: rooms[0].propertyId,
//             },
//           },
//           user: {
//             connect: {
//               id: userId,
//             },
//           },
//           bookingRooms: {
//             create: rooms.map((room) => ({
//               roomId: room.roomId,
//               quantity: room.quantity,
//             })),
//           },
//         },
//         include: {
//           bookingRooms: {
//             include: {
//               room: true,
//             },
//           },
//           property: true,
//           user: {
//             select: {
//               id: true,
//               name: true,
//               email: true,
//               phone: true,
//             },
//           },
//         },
//       });

//       // Incerase number of referrals of the user
//       if (coupon.data) {
//         await prisma.user.update({
//           where: { id: coupon.data.id },
//           data: {
//             referrals: {
//               increment: 1,
//             },
//           },
//         });
//       }
//       // Update room availability
//       await Promise.all(
//         rooms.map((room) =>
//           prisma.room.update({
//             where: { id: room.roomId },
//             data: {
//               numberOfAvailableRooms: {
//                 decrement: room.quantity,
//               },
//             },
//           })
//         )
//       );

//       return newBooking;
//     });

//     console.log("Booking created successfully");
//     return res.status(201).json({
//       status: "success",
//       message: "Booking created successfully",
//       data: booking,
//     });
//   } catch (error) {
//     console.error("Error in createBooking:", error);
//     return res.status(500).json({
//       status: "error",
//       message: error.message || "Error creating booking",
//     });
//   }
// };

const createBooking = async (req, res) => {
  try {
    console.log("hello");
    
    const { rooms, couponCode } = req.body;
    const { id: userId } = req.user;

    // Validate room availability and calculate payment
    const roomAvailability = await Promise.all(
      rooms.map(async (room) => {
        const dbRoom = await prisma.room.findUnique({ where: { id: room.roomId } });
        if (!dbRoom) throw new Error(`Room ${room.roomId} not found`);
        if (dbRoom.numberOfAvailableRooms < room.quantity) {
          throw new Error(`Not enough rooms available for ${dbRoom.name}`);
        }
        return { ...room, rent: dbRoom.rent, propertyId: dbRoom.propertyId };
      })
    );

    const paymentAmount = roomAvailability.reduce(
      (total, room) => total + Number(room.rent) * room.quantity,
      0
    );

    // Validate coupon
    const coupon = await validateCouponCodeInternal(couponCode, userId);
    console.log(coupon);
    
    if (coupon.status === "error") {
      return res.status(400).json({ status: "error", message: coupon.message });
    }
    const discountAmount = coupon.status === "success" ? coupon.data.discount : 0;
    const paidAmount = paymentAmount - discountAmount;
    console.log(paidAmount);
    // Create Razorpay Order
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(paidAmount * 100), // Razorpay uses paise
      currency: "INR",
      receipt: `livonto_booking_${Date.now()}`,
      payment_capture: 1,
    });

    // Create booking (status = PENDING_CONFIRMATION)
    const booking = await prisma.$transaction(async (prisma) => {
      const newBooking = await prisma.booking.create({
        data: {
          paymentAmount,
          discountAmount,
          paidAmount,
          status: "PENDING_CONFIRMATION",
          razorpayOrderId: razorpayOrder.id,
          paymentStatus: "CREATED",
          validity: null,
          property: { connect: { id: roomAvailability[0].propertyId } },
          user: { connect: { id: userId } },
          bookingRooms: {
            create: rooms.map((room) => ({
              roomId: room.roomId,
              quantity: room.quantity,
            })),
          },
        },
        include: {
          bookingRooms: { include: { room: true } },
          property: true,
          user: { select: { id: true, name: true, email: true, phone: true } },
        },
      });

      // Referral count increment
      if (coupon.data) {
        await prisma.user.update({
          where: { id: coupon.data.id },
          data: { referrals: { increment: 1 } },
        });
      }

      // Decrement room availability
      await Promise.all(
        rooms.map((room) =>
          prisma.room.update({
            where: { id: room.roomId },
            data: {
              numberOfAvailableRooms: {
                decrement: room.quantity,
              },
            },
          })
        )
      );

      return newBooking;
    });

    // Return booking + Razorpay order to frontend
    return res.status(201).json({
      status: "success",
      message: "Booking created, proceed to payment",
      data: {
        booking,
        razorpayOrder,
      },
    });
  } catch (error) {
    console.error("Error in createBooking:", error);
    return res.status(500).json({
      status: "error",
      message: error.message || "Error creating booking",
    });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ status: "error", message: "Missing payment details" });
    }

    // Verify signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ status: "error", message: "Invalid signature" });
    }

    // Update booking with payment success
    const booking = await prisma.booking.update({
      where: { razorpayOrderId: razorpay_order_id },
      data: {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        paymentStatus: payment_status.SUCCESS,
        status: booking_status.CONFIRMED,
        paidAt: new Date(),
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Payment verified and booking confirmed",
      data: booking,
    });
  } catch (error) {
    console.error("Error in verifyPayment:", error);
    return res.status(500).json({
      status: "error",
      message: error.message || "Payment verification failed",
    });
  }
};

const handleRazorpayWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const receivedSignature = req.headers["x-razorpay-signature"];
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(req.body)
      .digest("hex");

    if (receivedSignature !== expectedSignature) {
      return res.status(400).json({ status: "error", message: "Invalid webhook signature" });
    }

    const payload = JSON.parse(Buffer.from(req.body).toString());
    if (payload.event === "payment.captured") {
      const payment = payload.payload.payment.entity;

      const booking = await prisma.booking.findFirst({
        where: { razorpayOrderId: payment.order_id },
      });

      if (booking && booking.paymentStatus !== payment_status.SUCCESS) {
        await prisma.booking.update({
          where: { id: booking.id },
          data: {
            razorpayPaymentId: payment.id,
            paymentStatus: payment_status.SUCCESS,
            paidAt: new Date(payment.created_at * 1000),
            status: booking_status.CONFIRMED,
          },
        });

        console.log(`Booking ${booking.id} marked as CONFIRMED via webhook`);
      }
    }

    return res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Error in Razorpay webhook:", error);
    return res.status(500).json({
      status: "error",
      message: error.message || "Webhook error",
    });
  }
};

/**
 * @desc Get a booking
 * @route GET /booking
 * @access Private
 */
const getAllBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: {
        property: {
          managerId:
            req.user.role == user_role.MANAGER ? req.user.id : undefined,
        },
      },
      include: {
        visit: true,
        bookingRooms: {
          include: {
            room: true,
          },
        },
        property: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
    console.log("Bookings fetched successfully");
    return res.status(200).json({
      status: "success",
      message: "Bookings fetched successfully",
      data: bookings,
    });
  } catch (error) {
    console.error("Error in getAllBookings:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching bookings",
    });
  }
};

/**
 * @desc Get a booking
 * @route GET /booking/:id
 * @access Private
 */
const getABooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await prisma.booking.findUnique({
      where: {
        id,
      },
      include: {
        visit: true,
        bookingRooms: {
          include: {
            room: true,
          },
        },
        property: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
    if (!booking) {
      return res.status(404).json({
        status: "error",
        message: "Booking not found",
      });
    }
    console.log("Booking fetched successfully");
    return res.status(200).json({
      status: "success",
      message: "Booking fetched successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Error in getABooking:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching booking",
    });
  }
};

// Separate validation logic from route handler
const validateCouponCodeInternal = async (couponCode, userId) => {
  if (!couponCode) {
    return { status: "pass", message: "No coupon code provided" };
  }

  const user = await prisma.user.findFirst({
    where: {
      referralCode: couponCode,
    },
  });

  if (!user) {
    return { status: "error", message: "Not a valid coupon" };
  }

  if (user.id === userId) {
    return {
      status: "error",
      message: "You cannot use your own referral code",
    };
  }

  return {
    status: "success",
    message: "It's a valid coupon",
    data: { id: user.id, discount: Number(process.env.COUPON_DISCOUNT) },
  };
};

// Update the route handler to use the internal function
const validateCouponCode = async (req, res) => {
  const { couponCode } = req.body;
  const { id: userId } = req.user;

  const result = await validateCouponCodeInternal(couponCode, userId);
  return res.status(result.status === "success" ? 200 : 400).json({
    status: result.status,
    message: result.message,
    data: result.data?.discount || null,
  });
};

/**
 * @desc Get a booking for property_owner
 * @route GET /booking/scanner/:id
 * @access Private
 */
const getABookingForScanner = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await prisma.booking.findUnique({
      where: {
        id,
      },
      include: {
        bookingRooms: {
          include: {
            room: true,
          },
        },
        property: {
          select: {
            name: true,
            address: true,
            city: true,
            pinCode: true,
            manager: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },

        user: {
          select: {
            id: true,
            profileImage: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
    if (!booking) {
      return res.status(404).json({
        status: "error",
        message: "Booking not found",
      });
    }
    console.log("Booking fetched successfully");
    return res.status(200).json({
      status: "success",
      message: "Booking fetched successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Error in getABooking:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching booking",
    });
  }
};

/**
 * @desc Update booking status to ACTIVE
 * @route PATCH /bookings/:id/activate
 * @access Private (ADMIN/MANAGER only)
 */
const activateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    // const { role } = req.user;

    // Get booking
    const booking = await prisma.booking.findUnique({
      where: {
        id,
        // property: {
        //   managerId: role == user_role.MANAGER ? req.user.id : undefined,
        // },
      },
      include: {
        property: true,
      },
    });

    if (!booking) {
      return res.status(404).json({
        status: "error",
        message: "Booking not found",
      });
    }

    if (booking.status !== booking_status.PENDING_CONFIRMATION) {
      return res.status(400).json({
        status: "error",
        message: "Only PAID bookings can be activated",
      });
    }

    // Update booking status and set validity
    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: {
        status: booking_status.CONFIRMED,
        validity: new Date(
          new Date().setHours(23, 59, 59, 999) + 30 * 24 * 60 * 60 * 1000
        ), // till the end of the 30th day
      },
      include: {
        bookingRooms: {
          include: {
            room: true,
          },
        },
        property: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Booking activated successfully",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Error in activateBooking:", error);
    return res.status(500).json({
      status: "error",
      message: "Error activating booking",
    });
  }
};

const voucherValidity = async (req, res) => {
  const { id } = req.params;
  // Get booking
  const booking = await prisma.booking.findUnique({
    where: {
      id,
      // property: {
      //   managerId: role == user_role.MANAGER ? req.user.id : undefined,
      // },
    },
    include: {
      property: true,
    },
  });

  if (!booking) {
    return res.status(404).json({
      status: "error",
      message: "Booking not found",
    });
  }
  const now = new Date();
  const validity = booking.validity;
  if (validity && validity < now) {
    return res.status(200).json({
      status: "success",
      message: "Voucher is valid",
      data: "Valid till " + validity.toISOString(),
    });
  } else {
    return res.status(200).json({
      status: "error",
      message: "Voucher is expired",
    });
  }
};
/**
 * @desc Cron job to check and expire bookings
 * Should run daily
 */
// const checkAndExpireBookings = async () => {
//   try {
//     const now = new Date();

//     // Find active bookings that have passed their validity
//     const expiredBookings = await prisma.booking.findMany({
//       where: {
//         status: booking_status.ACTIVE,
//         validity: {
//           lt: now,
//         },
//       },
//     });

//     // Update expired bookings
//     await prisma.$transaction(
//       expiredBookings.map((booking) =>
//         prisma.booking.update({
//           where: { id: booking.id },
//           data: {
//             status: booking_status.EXPIRED,
//           },
//         })
//       )
//     );

//     console.log(`Successfully expired ${expiredBookings.length} bookings`);
//   } catch (error) {
//     console.error("Error in checkAndExpireBookings:", error);
//   }
// };

export default {
  createBooking,
  getAllBookings,
  validateCouponCode,
  getABooking,
  getABookingForScanner,
  activateBooking,
  voucherValidity,
  verifyPayment,
  handleRazorpayWebhook,
  // checkAndExpireBookings,
};
