"use client";

import Link from "next/link";
import { useAuthStore } from "auth";
// import { Button } from "@/components/ui/button";
import {
  ModeToggle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "ui";
import { FcGoogle } from "react-icons/fc";
// import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
// import { apiService } from "auth/services/apiService";
import { CircleUserRound, LogOutIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

function Navbar() {
  const router = useRouter();
  const { token, logout, user } = useAuthStore();
  const pathname = usePathname();

  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Only set mounted to true after the component has mounted on the client
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleGoogleSignIn = () => {
    const callbackUrl = window.location.pathname + window.location.search;
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  };

  const handleSignOut = () => {
    logout();
    router.push("/");
  };
  return (
    <div>
      <nav className="dark:bg-[#1A1325] bg-white dark:border-gray-800 border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              {mounted && theme === "dark" ? (
                <img
                  src="/logo-white-removebg.png"
                  alt="Logo"
                  className="w-36 translate-y-1"
                />
              ) : (
                <img
                  src="/logo-removebg.png"
                  alt="Logo"
                  className="w-36 translate-y-1"
                />
              )}
            </Link>

            <div className="flex items-center space-x-3 sm:space-x-6">
              <div className="flex items-center">
                <ModeToggle />
              </div>
              {token && user?.profile?.profileImage && (
                <div className="flex items-center space-x-3 sm:space-x-6">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <div className="p-0 rounded-full overflow-hidden hover:bg-[#4a1d7a] font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#5F259F]/30 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center">
                        <img
                          src={user?.profile?.profileImage}
                          alt="profile image"
                          className="object-cover w-full h-full"
                        />
                      </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-36 bg-[#5F259F] text-white"
                      align="start"
                    >
                      <DropdownMenuLabel>My Account</DropdownMenuLabel>
                      <DropdownMenuGroup>
                        <Link href="/my-profile">
                        <DropdownMenuItem>Profile</DropdownMenuItem>
                        </Link>
                        <Link href="/my-visits">
                          <DropdownMenuItem>Visits</DropdownMenuItem>
                        </Link>
                        <Link href="/refer">
                        <DropdownMenuItem>Refer and Earn</DropdownMenuItem>
                        </Link>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator className="bg-white/50" />
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left"
                      >
                        <DropdownMenuItem>Log out</DropdownMenuItem>
                      </button>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
              <div className="flex items-center">
                {!token && (
                  <div className="flex items-center space-x-2">
                  <button
                    className="flex items-center space-x-1 sm:space-x-2 p-2 sm:px-4 sm:py-2 rounded-md text-[#5F259F] bg-white border-[#5F259F] border-2 hover:bg-slate-100 font-medium transition-all duration-300 hover:shadow-lg text-xs sm:text-base"
                    onClick={handleGoogleSignIn}
                  >
                    {/* <FcGoogle className="h-4 w-4 sm:h-5 sm:w-5" /> */}
                    <span>Sign in</span>
                  </button>
                  <Link href="/refer" 
                    className="flex items-center space-x-1 sm:space-x-2 p-2 sm:px-4 sm:py-2 rounded-md text-[#5F259F] bg-white border-[#5F259F] border-2 hover:bg-slate-100 font-medium transition-all duration-300 hover:shadow-lg text-xs sm:text-base">
                    
                    <span className="md:hidden">Earn</span>
                    <span className="hidden md:block">Refer and Earn</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="h-fit py-2 bg-[#5F259F] flex items-center justify-center dark:bg-white text-white dark:text-[#5F259F] ">
        <div className="text-xs md:text-sm font-medium text-center flex flex-col md:flex-row items-center">
          <div className="flex items-center">
            <span>For PG Booking Enquiry : </span>
            <Link
              href="tel:6293010501"
              target="_blank"
              className="hover:underline hover:text-white ml-1"
            >
              6293010501
            </Link>
            <span className="mx-2">|</span>
            <Link
              href="tel:7047133182"
              target="_blank"
              className="hover:underline hover:text-white"
            >
              7047133182
            </Link>
            <span className="mx-2 hidden md:inline">|</span>
          </div>
          <div className="flex items-center mt-1 md:mt-0">
            <Link
              href="tel:9831068248"
              target="_blank"
              className="hover:underline hover:text-white"
            >
              9831068248
            </Link>
            <span className="mx-2 hidden md:inline">|</span>
            <span className="md:hidden mx-2">|</span>
            <span>Timings : 10:00 AM to 8:00 PM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
export { Navbar };
