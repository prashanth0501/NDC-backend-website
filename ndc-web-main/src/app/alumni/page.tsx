import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Alumni Network",
  description: "Connect with the Nagarjuna Degree College alumni network. Stay updated with alumni events, achievements, and opportunities.",
};

import GlobalBanner from "@/components/GlobalBanner/GlobalBanner";
import VisionMission from "@/components/Alumni/VisionMission";
import Association from "@/components/Alumni/Association";
import { getAlumni } from "@/services/data.service";

export const revalidate = 300;

const Alumni = async () => {
  const alumniData: any = await getAlumni();

  if (!alumniData) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col w-full overflow-hidden">
      <GlobalBanner 
        eyebrow={alumniData.BannerSection.eyebrow}
        title={alumniData.BannerSection.title} 
        subtitle={alumniData.BannerSection.subtitle}
        image={alumniData.BannerSection.image} 
      />

      <VisionMission data={alumniData.VisionMission} />

      <Association data={alumniData.AlumniAssciation} />
    </main>
  );
};

export default Alumni;
