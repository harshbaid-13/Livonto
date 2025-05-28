import Image from "next/image";
import Link from "next/link";

const ContactCard = ({ name, email, image, phone }) => {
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
        <p className="text-sm font-medium text-gray-900 truncate dark:text-white">
          {phone ? (
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href={`https://wa.me/${phone.replace(/\D/g, "")}`}
            >
              {name || "Not Assigned"}
            </Link>
          ) : (
            <span>{name || "Not Assigned"}</span>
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
