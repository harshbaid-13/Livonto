import Image from "next/image";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";

const ContactCard = ({ name, email, image, phone, userId }) => {
  return (
    <div className="flex items-center">
      <div className="shrink-0">
        {phone ? (
          <Link
            target="_blank"
            rel="noopener noreferrer"
            href={`https://wa.me/${phone.replace(/\D/g, "")}`}
          >
            <Image
              className="w-8 h-8 rounded-full"
              src={image || `/manager.jpg`}
              alt={name || "Profile Image"}
              width={32}
              height={32}
            />
          </Link>
        ) : (
          <Image
            className="w-8 h-8 rounded-full"
            src={image || `/manager.jpg`}
            alt={name || "Profile Image"}
            width={32}
            height={32}
          />
        )}
      </div>
      <div className="flex-1 min-w-0 ms-2">
        <p className="text-sm font-medium text-gray-900 truncate dark:text-white flex items-center gap-2">
          <Link href={`/profile/${userId}`}>
            {name || "Not Assigned"}
          </Link>
          {phone && (
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href={`https://wa.me/${phone.replace(/\D/g, "")}`}
              className="text-green-500 hover:text-green-600"
            >
              <FaWhatsapp size={16} />
            </Link>
          )}
        </p>
        <p className="text-xs text-gray-500 underline truncate dark:text-gray-400">
          {email ? (
            <Link
              href={`mailto:${email}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {email}
            </Link>
          ) : (
            <span>No Email</span>
          )}
        </p>
      </div>
    </div>
  );
};

export default ContactCard;
