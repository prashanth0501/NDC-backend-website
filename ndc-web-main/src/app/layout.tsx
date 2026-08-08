
import { MantineProvider } from "@mantine/core";
import Script from "next/script";
import AppliIntegration from "@/components/AppliIntegration";
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Toaster } from 'react-hot-toast';

import type { Metadata } from "next";
import { Geist_Mono, Poppins, Caveat } from "next/font/google";
import "./globals.css";

import Banner from "@/components/Banner/Banner";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import React from "react";


const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Nagarjuna Degree College",
    default: "Nagarjuna Degree College | Empowering Future Leaders",
  },
  description: "Nagarjuna Degree College (NDC) provides world-class education with a focus on holistic development, academic excellence, and modern infrastructure in Bengaluru.",
  keywords: ["Nagarjuna Degree College", "NDC", "Degree College Bengaluru", "Top College in Bangalore", "Education"],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.nagarjunadegreecollege.co.in/"),
  openGraph: {
    title: "Nagarjuna Degree College",
    description: "Empowering Future Leaders through holistic education.",
    siteName: "Nagarjuna Degree College",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* <appli-integration id="68afee1c37e33175ed91cb17"></appli-integration> */}
      <body
        suppressHydrationWarning
        className={`${poppins.variable} ${geistMono.variable} ${caveat.variable} antialiased`}
      >
        <MantineProvider>

          <main className="font-sans">
            <Toaster position="top-right" />
            <Banner/>
            <Header/>
            {children}
            <Footer/>
          </main>

          
          <Script
            src="https://www.appli.today/_next/static/bundle.js"
            strategy="afterInteractive"
          />
          <script src="https://ai-analytics-platform-mal5.vercel.app/t.js" data-site="6a76187b68b6cd36d719d6d9" data-site-type="project"></script>
           <AppliIntegration />
        </MantineProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
