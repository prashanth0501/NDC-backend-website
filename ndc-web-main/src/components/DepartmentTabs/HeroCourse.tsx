"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import GlobalBanner from "@/components/GlobalBanner/GlobalBanner";
import { Reveal } from "@/components/ui/Reveal";
import { useLiveData } from "@/hooks/useLiveData";
import { getDepartmentTab } from "@/services/data.service";

// Normalize a programme key ("b.com", "BCOM") to a comparable form.
const normalizeKey = (key: string) =>
  key.toLowerCase().replace(/[\s.&_-]/g, "").trim();

const HeroCourse: React.FC = () => {
  const searchParams = useSearchParams();
  const programme = searchParams.get("programme") || "";

  // Per-programme banner content comes from the backend (department-banners
  // endpoint, seeded from data-export) — no bundled hardcoded copy.
  const { data: banners } = useLiveData(() => getDepartmentTab("/department/banners"));

  const normalizedProgramme = normalizeKey(programme);

  const content = (() => {
    if (!banners || typeof banners !== "object") return undefined;
    for (const [key, value] of Object.entries(banners)) {
      if (normalizeKey(key) === normalizedProgramme) return value as any;
    }
    return undefined;
  })();

  return (
    <Reveal as="div" className="w-full">
      <GlobalBanner
        eyebrow="Department"
        title={content?.title ?? "Programme Not Found"}
        image={content?.image}
        breadcrumbs={[
          { label: "Home", path: "/" },
          { label: "Departments", path: "/departments" },
          { label: content?.title ?? "Programme" },
        ]}
      />
    </Reveal>
  );
};

export default HeroCourse;
