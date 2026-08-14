import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useBreakpointValue, Flex, Text } from "@chakra-ui/react";
import { MdDesktopWindows } from "react-icons/md";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { VerticalLayout } from "./components/VerticalLayout";
import { Login } from "./pages/Authentication/Login";
import { DashboardPage } from "./pages/DashboardPage";
import { GenericSingletonPage } from "./pages/GenericSingletonPage";
import { SiteSettingsPage } from "./pages/SiteSettingsPage";
import { DepartmentEditorPage } from "./pages/DepartmentEditorPage";
import { DepartmentsOverviewPage } from "./pages/DepartmentsOverviewPage";
import { ActivityCellsPage } from "./pages/ActivityCellsPage";
import { ActivityCellDetailPage } from "./pages/ActivityCellDetailPage";
import { ActivitiesOverviewPage } from "./pages/ActivitiesOverviewPage";
import { BlogsListPage } from "./pages/BlogsListPage";
import { BlogEditPage } from "./pages/BlogEditPage";
import { SubmissionsInboxPage } from "./pages/SubmissionsInboxPage";
import { ProfilePage } from "./pages/ProfilePage";
import { GalleryPage } from "./pages/GalleryPage";
import { AboutNdcPage } from "./pages/AboutNdcPage";
import { StudentsPage } from "./pages/StudentsPage";
import { CertificateCoursesPage } from "./pages/CertificateCoursesPage";
import { ContactUsPage } from "./pages/ContactUsPage";
import { ResearchPage } from "./pages/ResearchPage";
import { ResearchForumPage } from "./pages/ResearchForumPage";
import { ApplyNowPage } from "./pages/ApplyNowPage";
import { IicPage } from "./pages/IicPage";
import { IqacPage } from "./pages/IqacPage";
import { AlumniPage } from "./pages/AlumniPage";
import { AdmissionsPage } from "./pages/AdmissionsPage";
import { LibraryPage } from "./pages/LibraryPage";
import { QuestionBankPage } from "./pages/QuestionBankPage";
import { HomePage } from "./pages/HomePage";
import { SportsPage } from "./pages/SportsPage";
import { SamasthiPage } from "./pages/SamasthiPage";
import { UsersPage } from "./pages/UsersPage";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { AdminRoute } from "./auth/AdminRoute";

export default function App() {
  const isSupported = useBreakpointValue({ base: false, md: true });

  if (isSupported === false) {
    return (
      <Flex h="100vh" align="center" justify="center" direction="column" bg="gray.50" p={8} textAlign="center">
        <MdDesktopWindows size={64} color="#f6872a" style={{ marginBottom: "16px" }} />
        <Text fontSize="xl" fontWeight={600} color="#0e2455">
          Admin is supported only for tab and above px
        </Text>
        <Text color="gray.500" mt={2}>
          Please use a tablet or desktop device to access the administration panel.
        </Text>
      </Flex>
    );
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="colored" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<VerticalLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/site-settings" element={<SiteSettingsPage />} />
              <Route path="/about-ndc" element={<AboutNdcPage />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/certificate-courses" element={<CertificateCoursesPage />} />
              <Route path="/contact-us-page" element={<ContactUsPage />} />
              <Route path="/research" element={<ResearchPage />} />
              <Route path="/research-forum" element={<ResearchForumPage />} />
              <Route path="/apply-now-page" element={<ApplyNowPage />} />
              <Route path="/page/:title/:route" element={<GenericSingletonPage />} />
              <Route path="/department-details-editor" element={<DepartmentEditorPage />} />
              <Route path="/departments-page" element={<DepartmentsOverviewPage />} />
              <Route path="/activity-cells" element={<ActivityCellsPage />} />
              <Route path="/activity-cells/:cellId" element={<ActivityCellDetailPage />} />
              <Route path="/activities-page" element={<ActivitiesOverviewPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/iic" element={<IicPage />} />
              <Route path="/iqac" element={<IqacPage />} />
              <Route path="/alumni" element={<AlumniPage />} />
              <Route path="/admissions" element={<AdmissionsPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/question-bank" element={<QuestionBankPage />} />
              <Route path="/home-page" element={<HomePage />} />
              <Route path="/sports" element={<SportsPage />} />
              <Route path="/samashti" element={<SamasthiPage />} />
              <Route element={<AdminRoute />}>
                <Route path="/users" element={<UsersPage />} />
              </Route>
              <Route path="/blogs" element={<BlogsListPage />} />
              <Route path="/blogs/:postId" element={<BlogEditPage />} />
              <Route path="/submissions/:kind" element={<SubmissionsInboxPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
