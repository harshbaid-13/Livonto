"use client";
import React from "react";
import { useAuthStore } from "auth/store/authStore";
import { Button } from "ui/src/button";
import { useRouter } from "next/navigation";

export default function ReferAndEarn() {
  const router = useRouter();
  const { token, user } = useAuthStore();
  const referralCode = user?.profile?.referralCode;

  const handleLogin = () => {
    const callbackUrl = "/my-profile";
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-8 bg-white dark:bg-[#3e2c5f] rounded-xl shadow-lg p-6 border border-[#f3eafd] dark:border-0">
        <div className="w-full flex flex-col gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-[#5F259F] dark:text-white mb-2">Refer your Friends and Win Rewards</h1>
          <p className="text-gray-700 dark:text-gray-300 text-base mb-2">
            When your friend makes a purchase, they will get <span className="font-semibold text-[#5F259F] dark:text-white">Rs.500 off</span> instantly, &amp; you will get <span className="font-semibold text-[#5F259F] dark:text-white">Rs.1500 cash</span> within 7 working days.
          </p>
          <div className="bg-[#f3eafd] rounded-lg p-4 flex flex-col gap-2">
            {token && referralCode ? (
              <div className="flex flex-col gap-2">
                <span className="text-gray-800 font-medium">Your Referral Code:</span>
                <span className="text-2xl font-bold text-[#5F259F]  tracking-widest bg-white px-4 py-2 rounded-lg border border-[#e0d3f7] w-fit">{referralCode}</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <span className="text-gray-800 font-medium mb-2">Login to see your referral code</span>
                <Button onClick={handleLogin} variant="default" size="lg" className="w-fit dark:bg-[#3e2c5f]">Login</Button>
              </div>
            )}
          </div>
          <div className="mt-4">
            <h2 className="font-semibold text-[#5F259F] dark:text-white mb-1">Terms &amp; Conditions</h2>
            <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 text-sm space-y-1">
              <li>Referrer should be an existing tenant of Livonto.</li>
              <li>Rewards earned from Refer &amp; Earn will be shown at your profile page.</li>
              <li>Points can neither be exchanged nor be transferred.</li>
              <li>Only registered users can use this benefit.</li>
              <li>Livonto reserves the right to amend these terms and conditions at any time without any prior notice.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
