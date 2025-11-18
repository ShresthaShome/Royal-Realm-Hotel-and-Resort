import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTopButton from "@/components/ScrollToTopButton";
// import { Toaster } from "react-hot-toast";
// import { AppProvider } from "@/context/AppProvider";

export const metadata: Metadata = {
  title: "Hotel Management App",
  description: "Made with ❤️ by Shrestha Shome Ullas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/* <AppProvider> */}
        {/* <Toaster /> */}
        <Navbar />
        {children}
        <Footer />
        <ScrollToTopButton />
        {/* </AppProvider> */}
      </body>
    </html>
  );
}
