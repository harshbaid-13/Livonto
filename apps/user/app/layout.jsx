import { Poppins } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { headers } from "next/headers";
import { Toaster } from "react-hot-toast";
import { Footer } from "ui";
import { Navbar } from "./components/Navbar";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata = {
  title: "Livonto",
  description: "PG Accommodation",
};

function getSubdomain(host) {
  const parts = host.split(".");
  if (parts.length > 1) {
    return parts[0];
  }
  return null;
}

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const host = headersList.get("host") || "";
  const subdomain = getSubdomain(host);
  console.log(subdomain || "user");
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.className} antialiased max-w-full mx-auto`}>
        <Providers>
          <Navbar />
          {children}
          <Footer />
        </Providers>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
