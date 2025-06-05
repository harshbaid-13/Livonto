"use client";

import Link from "next/link";
import { ModeToggle } from "./mode-toggle";
import { useRouter, usePathname } from "next/navigation";
import{ useAuthStore }from "auth/store/authStore";
import { user_role } from "ui";
import { CircleUserRound, LogOutIcon } from "lucide-react";

function NavbarAdmin({ headline }) {
  const router = useRouter();
  const pathname = usePathname();
  const { token, logout, user } = useAuthStore();

  const role = user?.profile?.role;

  const handleSignOut = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav className="dark:bg-black bg-white dark:border-gray-800 border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/">
              <img src="/logo.png" alt="" className="w-36"/>
            </Link>
          </div>
          <div className="flex items-center gap-8">
            {/* <div className="flex items-center">
              <ModeToggle />
            </div> */}
            {token && (
              <>
                {(role === user_role.ADMIN ||
                  // role === user_role.PROPERTY_OWNER ||
                  role === user_role.MANAGER) && (
                  <Link
                    href="/all-property"
                    className={`${
                      pathname === "/all-property"
                        ? "text-[#5F259F]"
                        : "dark:text-white text-gray-800 hover:text-[#5F259F]"
                    } transition-colors font-medium hover:underline`}
                  >
                    Properties
                  </Link>
                )}
                {role === user_role.ADMIN && (
                  <Link
                    href="/add-property"
                    className={`${
                      pathname === "/add-property"
                        ? "text-[#5F259F]"
                        : "dark:text-white text-gray-800 hover:text-[#5F259F]"
                    } transition-colors font-medium hover:underline`}
                  >
                    Create Property
                  </Link>
                )}
                {(role === user_role.MANAGER ||
                  role === user_role.EMPLOYEE ||
                  role === user_role.ADMIN) && (
                  <Link
                    href="/my-visits"
                    className={`${
                      pathname === "/my-visits"
                        ? "text-[#5F259F]"
                        : "dark:text-white text-gray-800 hover:text-[#5F259F]"
                    } transition-colors font-medium hover:underline`}
                  >
                    Visits
                  </Link>
                )}
                {role === user_role.ADMIN && (
                  <Link
                    href="/users"
                    className={`${
                      pathname === "/users"
                        ? "text-[#5F259F]"
                        : "dark:text-white text-gray-800 hover:text-[#5F259F]"
                    } transition-colors font-medium hover:underline`}
                  >
                    Users
                  </Link>
                )}
                {role === user_role.MANAGER && (
                  <Link
                    href="/users"
                    className={`${
                      pathname === "/users"
                        ? "text-[#5F259F]"
                        : "dark:text-white text-gray-800 hover:text-[#5F259F]"
                    } transition-colors font-medium hover:underline`}
                  >
                    Add Employees
                  </Link>
                )}

                {/* {role === user_role.PROPERTY_OWNER && (
                  <Link
                    href="/apply-property"
                    className={`${
                      pathname === "/apply-property"
                        ? "text-[#5F259F]"
                        : "dark:text-white text-gray-800 hover:text-[#5F259F]"
                    } transition-colors font-medium hover:underline`}
                  >
                    Apply Property
                  </Link>
                )} */}
                {role=== user_role.PROPERTY_OWNER ? <Link
                  href={"/all-property"}
                  className="px-4 py-2 rounded-md text-white text-base bg-[#5F259F] border-[#5F259F] border-2 hover:bg-[#4a1d7a] font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#5F259F]/30"
                >
                  See Properties
                </Link> : <Link
                  href={"/my-profile"}
                  className="px-4 py-2 rounded-md text-white text-base bg-[#5F259F] border-[#5F259F] border-2 hover:bg-[#4a1d7a] font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#5F259F]/30"
                >
                  <CircleUserRound />
                </Link>}
                {}
                <button
                  onClick={handleSignOut}
                  className="px-4 py-2 rounded-md text-[#5F259F] bg-white border-[#5F259F] border-2 hover:bg-slate-100 font-medium transition-all duration-300 hover:shadow-lg box-border"
                >
                  <LogOutIcon />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export {NavbarAdmin}