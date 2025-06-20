import React from 'react';
import Link from 'next/link';

const CancellationPolicyPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#1A1325]">
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10 md:py-16">
        <h1 className="text-2xl md:text-4xl font-bold mb-6 text-[#5F259F] dark:text-[#d8b4ff]">Livonto Cancellation and Property Change Policy</h1>
        <p className="text-base md:text-lg mb-8 text-black dark:text-white">
          At Livonto, we recognize that circumstances can change. Our policies aim to provide reasonable flexibility to Users while maintaining operational clarity and fairness for our partner Accommodation Providers.
        </p>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">1. Cancellation Policy</h2>
          <div className="mb-4">
            <h3 className="font-semibold text-[#5F259F] dark:text-[#d8b4ff]">a. Free Cancellation Window</h3>
            <p className="ml-4 text-black dark:text-white">Users may cancel their booking within 24 hours of confirmation to receive a full refund. This applies only if the check-in date is more than 48 hours away at the time of cancellation.</p>
          </div>
          <div className="mb-4">
            <h3 className="font-semibold text-[#5F259F] dark:text-[#d8b4ff]">b. Cancellation After 24 Hours</h3>
            <p className="ml-4 text-black dark:text-white">Cancellations made after 24 hours from the time of booking will be non-refundable. However, in the event of a genuine emergency, requests may be considered on a case-by-case basis at Livonto's sole discretion.</p>
          </div>
          <div className="mb-4">
            <h3 className="font-semibold text-[#5F259F] dark:text-[#d8b4ff]">c. No-Show Clause</h3>
            <p className="ml-4 text-black dark:text-white">Failure to check in on the scheduled date without any written intimation will be treated as a no-show. In such cases, no refund or adjustment will be provided.</p>
          </div>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">2. Property Change Policy</h2>
          <div className="mb-4">
            <h3 className="font-semibold text-[#5F259F] dark:text-[#d8b4ff]">a. Change Request Period</h3>
            <p className="ml-4 text-black dark:text-white">A User may request to change the allotted PG accommodation within 72 hours of booking confirmation, subject to the conditions outlined below.</p>
          </div>
          <div className="mb-4">
            <h3 className="font-semibold text-[#5F259F] dark:text-[#d8b4ff]">b. Conditions for Change</h3>
            <ul className="list-disc ml-8 text-black dark:text-white">
              <li>The new PG property must be listed and managed under the Livonto platform.</li>
              <li>The change is subject to availability at the requested location.</li>
              <li>If the new property's rent is higher, the differential amount must be paid prior to transfer.</li>
              <li>If the new property has a lower rent, the difference may be refunded or adjusted at Livonto's discretion.</li>
              <li>Any applicable security deposit adjustments will follow the original payment mode and terms.</li>
            </ul>
          </div>
          <div className="mb-4">
            <h3 className="font-semibold text-[#5F259F] dark:text-[#d8b4ff]">c. Requests After 72 Hours</h3>
            <p className="ml-4 text-black dark:text-white">Requests made after the 72-hour window shall not be entertained except in extraordinary cases (e.g., safety, medical urgency), and any approvals shall be at the discretion of Livonto's management.</p>
          </div>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">3. How to Cancel or Request a Change</h2>
          <p className="ml-4 text-black dark:text-white mb-2">You may initiate a cancellation or property change request by contacting us via:</p>
          <ul className="list-disc ml-8 text-black dark:text-white mb-2">
            <li>Email: <Link href="mailto:info@livonto.com" target="_blank" className="underline text-[#5F259F] dark:text-[#d8b4ff]">info@livonto.com</Link></li>
            <li>Call/WhatsApp: <Link href="tel:+916293010501" target='_blank' className="underline text-[#5F259F] dark:text-[#d8b4ff]">+91-62930 10501</Link></li>
          </ul>
          <p className="ml-4 text-black dark:text-white">Please include your Booking ID, registered full name, and a brief reason for the request in all correspondence.</p>
        </section>
        <section>
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">Note:</h2>
          <p className="ml-4 text-black dark:text-white">This policy is subject to revision at Livonto's discretion. Users are advised to regularly visit our website for the latest updates. All decisions taken by Livonto shall be final and binding.</p>
        </section>
      </main>
    </div>
  );
};

export default CancellationPolicyPage;
