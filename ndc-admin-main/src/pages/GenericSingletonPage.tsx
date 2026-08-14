import type { ComponentType } from "react";
import { useParams } from "react-router-dom";
import { PageEditor } from "../components/PageEditor";
import { StudentsPage } from "../pages/StudentsPage";
import { CertificateCoursesPage } from "../pages/CertificateCoursesPage";
import { ContactUsPage } from "../pages/ContactUsPage";
import { ResearchPage } from "../pages/ResearchPage";
import { ResearchForumPage } from "../pages/ResearchForumPage";
import { ApplyNowPage } from "../pages/ApplyNowPage";

// Pages that have a bespoke studio editor — keep the legacy
// `/page/:title/:route` URL working by rendering the bespoke page instead
// of the generic JSON editor (which rendered image lists as raw URL rows).
const BESPOKE_ROUTES: Record<string, ComponentType> = {
  "/students": StudentsPage,
  "/certificate-courses": CertificateCoursesPage,
  "/contact-us-page": ContactUsPage,
  "/research": ResearchPage,
  "/research-forum": ResearchForumPage,
  "/apply-now-page": ApplyNowPage,
};

export function GenericSingletonPage() {
  const { title, route } = useParams<{ title: string; route: string }>();
  const decodedRoute = decodeURIComponent(route || "");
  const Bespoke = BESPOKE_ROUTES[decodedRoute];
  if (Bespoke) return <Bespoke />;
  return <PageEditor title={(title || "Page").replace(/-/g, " ")} route={decodedRoute} />;
}
