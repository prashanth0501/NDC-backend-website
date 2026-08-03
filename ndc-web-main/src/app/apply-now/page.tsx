import React, { Suspense } from "react";
import GlobalBanner from "@/components/GlobalBanner";
import ContactDetails from "@/components/ContactUs/ContactDetails";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apply Now",
  description: "Start your journey with Nagarjuna Degree College. Fill out the online application form for our undergraduate courses.",
};

import { Box } from "@mantine/core";

import Breadcrumb from "@/components/Breadcrumb/Breadcrumb";
import ApplyNowBanner from "@/components/ApplyNow/ApplyNowBanner";
import QueryForm from "@/components/ApplyNow/QueryForm";
import { getApplyNowPage, getContactUsPage } from "@/services/data.service";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";

export const revalidate = 300;

const ApplyNow = async () => {
  const applyData: any = await getApplyNowPage();
  const contactUsData: any = await getContactUsPage();

  if (!applyData) {
    return null;
  }

  const mapUrl = contactUsData?.MAP?.MapLink || "#";

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <GlobalBanner
        title={applyData?.BannerSection?.title || "Apply Now"}
        image={applyData?.BannerSection?.image}
        breadcrumbs={[
          { label: "Home", path: "/" },
          { label: "Apply Now" }
        ]}
      />

      <section className="py-20 lg:py-24 bg-gray-50/30">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-20 items-start">
            {/* Info rail */}
            <div className="lg:col-span-5">
              <ContactDetails 
                contactDetails={contactUsData?.contactDetails} 
                mapUrl={mapUrl} 
              />
            </div>

            {/* Form */}
            <div className="lg:col-span-7">
              <RevealGroup>
                <RevealItem>
                  <QueryForm />
                </RevealItem>
              </RevealGroup>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ApplyNow;
