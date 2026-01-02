"use client";

import Link from "next/link";
import { usePathname } from 'next/navigation';

const BottomSection = () => {
  return (
    <div className="bg-[#5F259F] w-full border-t border-purple-700/50 dark:border-gray-800 mt-8 py-4 text-center">
      <div className="flex justify-center items-center md:gap-2 md:flex-row flex-col">
        <p className="text-gray-300 dark:text-gray-400 text-sm uppercase">
          © {new Date().getFullYear()} Livonto PG solutions Private limited
        </p>
        <p className="hidden md:block text-gray-300 dark:text-gray-400">|</p>
        <p className="text-gray-300 dark:text-gray-400 text-sm">
          All rights reserved.
        </p>
      </div>
    </div>
  );

};

function Footer() {
  const pathname = usePathname();

  if (pathname === '/about' || pathname === '/cancellation-policy') return <BottomSection />;
  return (
    <footer className="bg-[#5F259F] dark:bg-[#3e2c5f] dark:from-gray-900 dark:to-black text-gray-200 pt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-x-16 gap-y-4">
          {/* About Section */}
          <div>
            <img src="/logo-white-removebg.png"  className="w-60 md:w-auto" alt="" />
          </div>
          <div>
            <h3 className="text-white text-lg font-bold mb-4 border-b-2 border-white inline-block">
              About Livonto
            </h3>
            <div>
              <p className="text-sm font-normal leading-relaxed mb-6">
                <Link
                  className="underline text-white"
                  href="https://www.linkedin.com/in/ayushman-agarwal-1ab93b294/"
                >
                  Ayushman Agarwal
                </Link>{" "}
                and{" "}
                <Link
                  className="underline text-white"
                  href="https://www.linkedin.com/in/aditiya-agarwal-0b8377245/"
                >
                  Aditiya Agarwal
                </Link>{" "}
                , co-founders and students at St. Xavier’s College, Kolkata,
                identified a gap in the PG rental market and launched Livonto- a
                trusted platform simplifying the search for quality
                accommodations. <Link href='/about' className="text-white underline"> read more...</Link>
              </p>
              <div className="text-gray-300 dark:text-gray-100 mt-2 flex items-start space-x-2 pb-2">
                <span>
                  <Link
                    href="/terms-and-conditions"
                    target="_blank"
                    className="hover:underline hover:text-white"
                  >
                    Terms & Conditions
                  </Link>
                  {" | "}
                  <Link
                    href="/cancellation-policy"
                    target="_blank"
                    className="hover:underline hover:text-white"
                  >
                    Cancellation Policy
                  </Link>
                </span>
              </div>

            </div>

          </div>
          {/* Quick Links */}
          {/* <div>
            <h3 className="text-white text-lg font-bold mb-4 border-b-2 border-purple-500 dark:border-purple-400 pb-0 inline-block">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/learn"
                  className="text-gray-300 dark:text-gray-400 hover:text-purple-300 dark:hover:text-white transition-colors duration-300 text-sm flex items-center space-x-2"
                >
                  <span>→</span>
                  <span>Learn</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-gray-300 dark:text-gray-400 hover:text-purple-300 dark:hover:text-purple-400 transition-colors duration-300 text-sm flex items-center space-x-2"
                >
                  <span>→</span>
                  <span>Privacy Policy</span>
                </Link>
              </li>
            </ul>
          </div> */}

          {/* Popular Cities */}
          {/* <div>
            <h3 className="text-white text-lg font-bold mb-4 border-b-2 border-purple-500 dark:border-purple-400 pb-0 inline-block">
              Popular Cities
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/bangalore"
                  className="text-gray-300 dark:text-gray-400 hover:text-purple-300 dark:hover:text-purple-400 transition-colors duration-300 text-sm flex items-center space-x-2"
                >
                  <span>→</span>
                  <span>Bangalore</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/mumbai"
                  className="text-gray-300 dark:text-gray-400 hover:text-purple-300 dark:hover:text-purple-400 transition-colors duration-300 text-sm flex items-center space-x-2"
                >
                  <span>→</span>
                  <span>Mumbai</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/delhi"
                  className="text-gray-300 dark:text-gray-400 hover:text-purple-300 dark:hover:text-purple-400 transition-colors duration-300 text-sm flex items-center space-x-2"
                >
                  <span>→</span>
                  <span>Delhi</span>
                </Link>
              </li>
            </ul>
          </div> */}

          {/* Contact Info */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4 border-b-2 border-white pb-0 inline-block">
              Contact Us
            </h3>
            <ul className="space-y-2">
              <li className="text-gray-300 dark:text-gray-100 text-sm flex items-center space-x-2">
                
                <span className="underline cursor-pointer hover:text-white text-base"><Link href="mailto:info@livonto.com">info@livonto.com</Link></span>
              </li>

              <li className="text-gray-300 dark:text-gray-100 mt-6 flex items-start space-x-2 hover:text-white text-base">
                
                <span>
                  Shree Manjari Building, <br />
                  1/1, Camac Street, 3rd Floor, <br />
                  Kolkata - 700016
                </span>
              </li>
              <li className="text-gray-300 dark:text-gray-100 mt-6 flex items-start space-x-2 pb-4">
                

                <span>
                  <Link href="tel:6293010501" target="_blank" className="hover:underline hover:text-white">6293010501</Link>{" | "}
                  <Link href="tel:7047133182" target="_blank" className="hover:underline hover:text-white">7047133182</Link>{" | "}
                  <Link href="tel:9831068248" target="_blank" className="hover:underline hover:text-white">9831068248</Link>
                </span>
              </li>
              <li className="flex space-x-4 mt-4">

                <a
                  href="https://www.facebook.com/share/1YFDo5HB7A/?mibextid=wwXIfr" target="_blank"
                  className="flex items-center gap-2 text-gray-300 dark:text-gray-100 hover:text-white hover:underline transition-colors duration-300"
                >
                  <svg
                    className="w-5 h-5 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg> Facebook
                </a>
                <a
                  href="https://www.linkedin.com/company/livonto/" target="_blank"
                  className="flex items-center gap-2 text-gray-300 dark:text-gray-100 hover:text-white hover:underline transition-colors duration-300"
                >
                  <svg
                    className="w-5 h-5 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg> Linkedin
                </a>
                <a
                  href="https://www.instagram.com/_livonto_" target="_blank"
                  className="flex items-center gap-2 text-gray-300 dark:text-gray-100 hover:text-white hover:underline transition-colors duration-300"
                >
                  <svg
                    className="w-5 h-5 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z" />
                  </svg> Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <BottomSection />
      </div>
    </footer>
  );
}

export { Footer };
