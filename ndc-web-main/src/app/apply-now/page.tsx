import React, { Suspense } from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apply Now",
  description: "Start your journey with Nagarjuna Degree College. Fill out the online application form for our undergraduate courses.",
};

import { Box } from "@mantine/core";

import Breadcrumb from "@/components/Breadcrumb/Breadcrumb";
import ApplyNowBanner from "@/components/ApplyNow/ApplyNowBanner";
import QueryForm from "@/components/ApplyNow/QueryForm";
import { getApplyNowPage } from "@/services/data.service";

export const revalidate = 300;

const ApplyNow = async () => {
  const applyData: any = await getApplyNowPage();

  if (!applyData) {
    return null;
  }

  return (
    <Box style={{ margin: "auto", width: "90%" }}>
      <Suspense>
        <Breadcrumb className="ml-0" />
      </Suspense>

      <ApplyNowBanner data={applyData.BannerSection} />

      <QueryForm />
    </Box>
  );
};

export default ApplyNow;
