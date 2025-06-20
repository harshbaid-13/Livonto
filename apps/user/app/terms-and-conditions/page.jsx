import React from 'react';
import Link from 'next/link';

const TermsAndConditionsPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#1A1325]">
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10 md:py-16">
        <h1 className="text-2xl md:text-4xl font-bold mb-6 text-[#5F259F] dark:text-[#d8b4ff]">Terms and Conditions of Use</h1>
        <p className="text-base md:text-lg mb-8 text-black dark:text-white">
          This document is an electronic record under the Information Technology Act, 2000 and the rules framed thereunder, and is published in accordance with Rule 3(1) of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021. It does not require any physical or digital signature.
        </p>
        <p className="text-base md:text-lg mb-8 text-black dark:text-white">
          This Terms and Conditions document (“Agreement”) is effective as of 10th day of June, 2025 and constitutes a legally binding agreement between the User ("you"/"your") and Livonto ("we"/"our"/"us"), a digital platform operated by [Insert Legal Entity Name], having its registered office at 8/1A Sir William Jones, Sarani, Middleton Row, Kolkata, West Bengal, India, 700071.
        </p>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">A. Definitions</h2>
          <ul className="list-decimal ml-8 text-black dark:text-white space-y-1">
            <li><b>"Platform"</b> refers to the website (<Link href="https://livonto.in" target="_blank" className="underline text-[#5F259F] dark:text-[#d8b4ff]">https://livonto.in</Link>) and associated mobile applications and digital services operated by Livonto.</li>
            <li><b>"Services"</b> means the facilitation of digital listings, promotion, coordination, and student onboarding into Paying Guest (PG) accommodations owned and managed by third-party operators.</li>
            <li><b>"Accommodation Provider"</b> means any third-party individual or entity who owns, operates or manages PG accommodations listed on the Platform.</li>
            <li><b>"User"</b> means any individual, parent, guardian, or entity accessing or availing the Services through the Platform.</li>
          </ul>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">B. Acceptance and Eligibility</h2>
          <p className="ml-4 text-black dark:text-white">By using or accessing the Platform, you confirm that you have read, understood and agreed to be bound by this Agreement. If you are under the age of 18, you must access or use the Services only under the supervision of a parent or legal guardian, who shall be deemed to have accepted these Terms on your behalf.</p>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">C. Nature of Services</h2>
          <p className="ml-4 text-black dark:text-white">Livonto is an online intermediary that facilitates discovery and coordination of PG accommodations. We do not own, lease, license or operate any listed property. Listings are made available by Accommodation Providers, who are solely responsible for the accuracy of information, availability, legal compliance, and the condition of the property. Livonto does not provide brokerage, real estate agency, tenancy or property management services.</p>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">D. User Obligations</h2>
          <ul className="list-decimal ml-8 text-black dark:text-white space-y-1">
            <li>Users shall provide complete, true, and accurate information at the time of registration and shall keep such information updated.</li>
            <li>Users are responsible for maintaining confidentiality of their login credentials and for all activities carried out through their account.</li>
            <li>Users agree not to:
              <ul className="list-disc ml-8">
                <li>Use the Platform for unlawful or unauthorised purposes;</li>
                <li>Post false, misleading, or defamatory content;</li>
                <li>Circumvent any payment obligations;</li>
                <li>Attempt to harm or disrupt the integrity or functionality of the Platform.</li>
              </ul>
            </li>
          </ul>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">E. Bookings and Financial Terms</h2>
          <ul className="list-decimal ml-8 text-black dark:text-white space-y-1">
            <li>The booking process is initiated via the Platform but is subject to acceptance and final confirmation by the Accommodation Provider.</li>
            <li>Users shall make payments, including security deposits, as per the agreed terms with the respective Accommodation Provider.</li>
            <li>Livonto is not a party to any rental or licence agreement and shall not be responsible for the actions or defaults of either party.</li>
            <li>Applicable taxes, including Goods and Services Tax (GST), shall be borne by the User in accordance with law.</li>
          </ul>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">F. Cancellations, Refunds and Exit</h2>
          <ul className="list-decimal ml-8 text-black dark:text-white space-y-1">
            <li>Cancellations, refunds and exit formalities are governed by the cancellation and refund policies of the respective Accommodation Provider.</li>
            <li>Livonto does not hold or disburse payments on behalf of any party unless explicitly agreed in writing.</li>
            <li>Users are advised to review specific accommodation policies before making payments or entering into any occupancy arrangement.</li>
          </ul>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">G. Limitation of Liability</h2>
          <ul className="list-decimal ml-8 text-black dark:text-white space-y-1">
            <li>To the fullest extent permitted by law, Livonto shall not be liable for:</li>
            <li>Any direct or indirect loss or damages arising from the actions or omissions of Accommodation Providers;</li>
            <li>Discrepancies in property description or availability;</li>
            <li>Any temporary or permanent disruption of Platform Services;</li>
            <li>Any disputes between the User and the Accommodation Provider.</li>
          </ul>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">H. User Content and Feedback</h2>
          <ul className="list-decimal ml-8 text-black dark:text-white space-y-1">
            <li>Users may voluntarily post reviews, feedback, and content about their experience on the Platform.</li>
            <li>Livonto reserves the right to remove, moderate or restrict access to such content without notice.</li>
            <li>By submitting content, the User grants Livonto a non-exclusive, worldwide, royalty-free license to use such content for lawful purposes.</li>
          </ul>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">I. Data Privacy and Security</h2>
          <p className="ml-4 text-black dark:text-white">All personal data collected shall be processed in accordance with applicable data protection laws in India. Please refer to our <Link href="/privacy" className="underline text-[#5F259F] dark:text-[#d8b4ff]">Privacy Policy</Link> for a detailed explanation of how data is collected, processed, stored and shared.</p>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">J. Modifications to Terms</h2>
          <p className="ml-4 text-black dark:text-white">Livonto reserves the right to modify these Terms, the Services or features of the Platform at any time. Users are encouraged to check the Terms periodically. Continued usage of the Platform shall constitute deemed acceptance of the amended Terms.</p>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">K. Suspension and Termination</h2>
          <p className="ml-4 text-black dark:text-white">Livonto may suspend, restrict or terminate access to the Platform at its sole discretion in the event of any breach of these Terms or misuse of the Services.</p>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">L. Intellectual Property Rights</h2>
          <p className="ml-4 text-black dark:text-white">All content, trademarks, logos, icons, service names and other intellectual property appearing on the Platform are the exclusive property of Livonto. No User is permitted to use or reproduce any proprietary material without prior written consent.</p>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">M. Governing Law and Dispute Resolution</h2>
          <p className="ml-4 text-black dark:text-white">These Terms shall be governed by and construed in accordance with the laws of India. Any dispute arising under or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts located in Kolkata, India.</p>
        </section>
        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">N. Grievance Redressal Mechanism</h2>
          <p className="ml-4 text-black dark:text-white">In accordance with Rule 3(2) of the IT Rules 2021, the grievance redressal contact is provided below:</p>
          <ul className="list-disc ml-8 text-black dark:text-white">
            <li>Grievance Officer: Mr. Mayank Saraf</li>
            <li>Email: <Link href="mailto:livontopg@gmail.com" target="_blank" className="underline text-[#5F259F] dark:text-[#d8b4ff]">livontopg@gmail.com</Link></li>
            <li>Address: 8/1A Sir William Jones, Sarani, Middleton Row, Kolkata, West Bengal, India, 700071.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#5F259F] dark:text-[#d8b4ff]">O. Contact Information</h2>
          <ul className="list-disc ml-8 text-black dark:text-white">
            <li>Mobile Number: <Link href="tel:+916293010502" target="_blank" className="underline text-[#5F259F] dark:text-[#d8b4ff]">+91-6293010502</Link></li>
            <li>Email: <Link href="mailto:livontopg@gmail.com" target="_blank" className="underline text-[#5F259F] dark:text-[#d8b4ff]">livontopg@gmail.com</Link></li>
            <li>Website: <Link href="https://livonto.in/" target="_blank" className="underline text-[#5F259F] dark:text-[#d8b4ff]">https://livonto.in/</Link></li>
          </ul>
        </section>
      </main>
    </div>
  );
};

export default TermsAndConditionsPage;
