import React, {Suspense} from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Certificate Courses",
  description: "Enhance your skills with our specialized certificate courses designed to provide practical knowledge and industry readiness.",
};

import { Box } from "@mantine/core";

import Breadcrumb from "@/components/Breadcrumb/Breadcrumb";
import CertificateCoursesBanner from "@/components/CertificateCourses/CertificateCoursesBanner";
import AboutCertificateCourses from "@/components/CertificateCourses/AboutCertificateCourses";
import Images from "@/components/CertificateCourses/Images";
import CoursesOutCome from "@/components/CertificateCourses/CoursesOutComes";
import { getCertificateCourses } from "@/services/data.service";

export const revalidate = 300;


const CertificateCourses = async () => {
    const apiData: Record<string, any> | null = await getCertificateCourses();

    return (
        <Box style={{ margin: "auto", width: "90%" }}>

            <CertificateCoursesBanner data={apiData?.BannerSection}/>

            <Suspense>
              <Breadcrumb className="ml-0"/>
            </Suspense>

            <AboutCertificateCourses data={apiData?.AboutVisionMissionSections}/>
            <Images data={apiData?.Images}/>
            <CoursesOutCome data={apiData?.CourseOutcome}/>
            
        </Box>

    )
}

export default CertificateCourses