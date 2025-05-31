import { FaWhatsapp } from "react-icons/fa6";
import Link from "next/link";
import { FaInstagram } from "react-icons/fa6";
const WhatsAppButton = () => {
  const whatsappNumber = process.env.WHATSAPP_NUMBER || "6293010501";
  const message = "Hi! I’m looking for a PG accommodation.";

  return (
    <div className="w-full max-w-[100rem] mx-auto px-6 md:px-16">
      <Link
        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
          message
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 bg-green-500 text-amber-50 p-3 rounded-full shadow-lg hover:bg-green-600 transition-colors duration-300 z-50"
      >
        <FaWhatsapp className="text-xl md:text-3xl" />
      </Link>
    </div>
  );
};

export { WhatsAppButton };
