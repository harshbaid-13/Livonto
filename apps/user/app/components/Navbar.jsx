"use client";

import Link from "next/link";
import { useAuthStore } from "auth";
// import { Button } from "@/components/ui/button";
import { ModeToggle } from "ui";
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

  const { theme, setTheme } = useTheme('light');
  const [extraTheme, setExtraTheme] = useState('light');
  useEffect(() => {
    setExtraTheme(theme);
  }
  , [theme]);

  // useEffect(() => {
  //   const checkAuthAndFetchProfile = async () => {
  //     const token = sessionStorage.getItem("token");
  //     setIsAuthenticated(!!token);

  //     if (token) {
  //       try {
  //         setIsLoading(true);
  //         const { data: userData, error: userError } = await apiService({
  //           url: "/profile",
  //           method: "GET",
  //           headers: {
  //             Authorization: `Bearer ${token}`,
  //           },
  //         });

  //         if (userError) {
  //           console.error("Error:", userError);
  //           // Handle invalid token
  //           handleSignOut();
  //           return;
  //         }

  //         sessionStorage.setItem("profile", JSON.stringify(userData.data));
  //         sessionStorage.setItem("role", userData.data.profile.role);
  //       } catch (error) {
  //         console.error("Error fetching profile:", error);
  //         handleSignOut();
  //       } finally {
  //         setIsLoading(false);
  //       }
  //     } else {
  //       setIsLoading(false);
  //     }
  //   };

  //   checkAuthAndFetchProfile();
  // }, []); // Only run on component mount

  const handleGoogleSignIn = () => {
    // sessionStorage.setItem("returnUrl", window.location.pathname);
    const callbackUrl = window.location.pathname + window.location.search;
    // window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  };

  const handleSignOut = () => {
    logout();
    router.push("/");
  };

  return (
    <nav className="dark:bg-[#3E2C5F] bg-white dark:border-gray-800 border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div>
            <Link href="/">
              {extraTheme === 'dark' && <img src="/logo_white.png" alt="" className="w-36 translate-y-1"/>}
              {extraTheme === 'light' && <img src="/logo.png" alt="" className="w-36 translate-y-1"/>}
            </Link>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-6">
            <div className="flex items-center">
              <ModeToggle />
            </div>
            {token && (
              <div className="flex items-center space-x-3 sm:space-x-6">
                <Link
                  href="/my-visits"
                  className={`${
                    pathname === "/my-visits"
                      ? "text-[#5F259F]"
                      : "dark:text-white text-gray-800 hover:text-[#5F259F]"
                  } transition-colors font-medium hover:underline text-sm sm:text-base`}
                >
                  Visits
                </Link>

                <Link
                  href={"/my-profile"}
                  className="p-2 sm:px-4 sm:py-2 rounded-md text-white text-base bg-[#5F259F] border-[#5F259F] border-2 hover:bg-[#4a1d7a] font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#5F259F]/30"
                >
                  <CircleUserRound className="h-4 w-4 sm:h-5 sm:w-5" />
                </Link>
              </div>
            )}

            <div className="flex items-center">
              {token ? (
                <button
                  onClick={handleSignOut}
                  className="p-2 sm:px-4 sm:py-2 rounded-md text-[#5F259F] bg-white border-[#5F259F] border-2 hover:bg-slate-100 font-medium transition-all duration-300 hover:shadow-lg"
                >
                  <LogOutIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              ) : (
                <button
                  className="flex items-center space-x-1 sm:space-x-2 p-2 sm:px-4 sm:py-2 rounded-md text-[#5F259F] bg-white border-[#5F259F] border-2 hover:bg-slate-100 font-medium transition-all duration-300 hover:shadow-lg text-xs sm:text-base"
                  onClick={handleGoogleSignIn}
                >
                  {/* <FcGoogle className="h-4 w-4 sm:h-5 sm:w-5" /> */}
                  <span>Sign in</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
export { Navbar };
