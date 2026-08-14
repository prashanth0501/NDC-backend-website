import { useEffect, useState } from "react";
import { Box, Flex, Input, Spinner, Stack, Text } from "@chakra-ui/react";
import {
  MdCampaign as BannerIcon,
  MdInfo as AboutIcon,
  MdCollections as ImagesIcon,
  MdFactCheck as OutcomeIcon,
} from "react-icons/md";
import { ImageControl } from "../components/ImageControl";
import { ImageListControl } from "../components/ImageListControl";
import { StringListEditor } from "../components/StringListEditor";
import { StructuredEditorBody } from "../components/StructuredEditorBody";
import { getCertificateCourses, updateCertificateCourses } from "../services/data.service";
import { publicPathForRoute } from "../config/publicPathMap";
import { triggerRevalidate } from "../services/revalidate";
import {
  CardHeader,
  Callout,
  EditorHeader,
  EditorLayout,
  Panel,
  SaveBar,
  SectionHead,
  SubtleCard,
  type TabCardSpec,
} from "../components/editorKit";

// Bespoke studio editor for the /certificate-courses singleton — gives the
// Banner Section and Images sections the same About Us–style editor (cover
// image + upload/remove controls) instead of the generic JSON form.
//
// Real doc shape (confirmed against the live /api/certificate-courses
// payload): { BannerSection: {title, image}, AboutVisionMissionSections:
// {title, AboutDescription:string[]}, Images: {title, images:string[]},
// CourseOutcome: {title, description:string[], Table:{Rows:[{slNo, name,
// designation, role}]}} }.
const TABS: TabCardSpec[] = [
  { id: "banner", label: "Banner Section", desc: "Page banner", icon: BannerIcon },
  { id: "about", label: "About / Vision & Mission", desc: "Intro paragraphs", icon: AboutIcon },
  { id: "images", label: "Images", desc: "Course gallery", icon: ImagesIcon },
  { id: "outcome", label: "Course Outcome", desc: "Outcome & table", icon: OutcomeIcon },
];

const SECTION_KEYS: Record<string, string> = {
  banner: "BannerSection",
  about: "AboutVisionMissionSections",
  images: "Images",
  outcome: "CourseOutcome",
};

const ROUTE = "/certificate-courses";

export function CertificateCoursesPage() {
  const [tabKey, setTabKey] = useState(TABS[0].id);
  const [formData, setFormData] = useState<any>({
    BannerSection: { title: "", image: "" },
    AboutVisionMissionSections: { title: "", AboutDescription: [] },
    Images: { title: "", images: [] },
    CourseOutcome: { title: "", description: [], Table: { Rows: [] } },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    getCertificateCourses()
      .then((response: any) => {
        if (response?.data) {
          setFormData((prev: any) => ({ ...prev, ...response.data }));
          setIsEditMode(true);
        }
      })
      .catch((err) => console.error("Error fetching Certificate Courses data:", err))
      .finally(() => setLoading(false));
  }, []);

  function updateSection(sectionKey: string, field: string, value: any) {
    setFormData((prev: any) => ({ ...prev, [sectionKey]: { ...(prev?.[sectionKey] ?? {}), [field]: value } }));
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await updateCertificateCourses(formData);
      setSavedAt(Date.now());
      const publicPath = publicPathForRoute(ROUTE);
      if (publicPath) triggerRevalidate(publicPath);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to save data.");
    } finally {
      setSaving(false);
    }
  }

  const banner = formData?.BannerSection ?? {};
  const about = formData?.AboutVisionMissionSections ?? {};
  const images = formData?.Images ?? {};

  return (
    <Stack gap={4}>
      <EditorHeader
        icon={AboutIcon}
        eyebrow="Content Manager"
        title="Certificate Courses"
        subtitle="Edits save directly to the live database and revalidate the public page."
        stats={TABS.length ? [{ value: TABS.length, label: "Sections" }] : undefined}
        mode={isEditMode ? "edit" : "create"}
      />
      {error && <Callout tone="error">{error}</Callout>}
      {savedAt && <Callout tone="success">Saved.</Callout>}

      {loading ? (
        <Spinner size="md" />
      ) : (
        <EditorLayout tabs={TABS} activeTab={tabKey} onChange={setTabKey}>
          <Panel p={5}>
            {/* Banner Section — cover image + title (About Us style) */}
            {tabKey === "banner" && (
              <>
                <SectionHead icon={BannerIcon} title="Banner Section" subtitle="Certificate Courses page banner." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      Banner Section Content
                    </Text>
                  </CardHeader>
                  <Box p={3}>
                    <Flex gap={3} align="flex-start" direction={{ base: "column", md: "row" }}>
                      <Box flex="0 0 180px" w={{ base: "full", md: "180px" }}>
                        <ImageControl
                          label="Cover Image"
                          value={banner.image ?? ""}
                          onChange={(url) => updateSection("BannerSection", "image", url)}
                        />
                      </Box>
                      <Stack flex="1" gap={2} w="full" minW={0} justify="center">
                        <Box>
                          <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                            Title
                          </Text>
                          <Input
                            size="xs"
                            value={banner.title ?? ""}
                            onChange={(e) => updateSection("BannerSection", "title", e.target.value)}
                            bg="white"
                          />
                        </Box>
                      </Stack>
                    </Flex>
                  </Box>
                </SubtleCard>
              </>
            )}

            {/* About / Vision & Mission — title + description paragraphs */}
            {tabKey === "about" && (
              <>
                <SectionHead icon={AboutIcon} title="About / Vision & Mission" subtitle="Introduction paragraphs shown on the page." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      About / Vision & Mission Content
                    </Text>
                  </CardHeader>
                  <Box p={3}>
                    <Stack gap={3} w="full">
                      <Box>
                        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                          Title
                        </Text>
                        <Input
                          size="xs"
                          value={about.title ?? ""}
                          onChange={(e) => updateSection("AboutVisionMissionSections", "title", e.target.value)}
                          bg="white"
                        />
                      </Box>
                      <Box>
                        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                          Description Paragraphs
                        </Text>
                        <StringListEditor
                          items={about.AboutDescription ?? []}
                          onChange={(v) => updateSection("AboutVisionMissionSections", "AboutDescription", v)}
                          addLabel="Add paragraph"
                          multiline
                        />
                      </Box>
                    </Stack>
                  </Box>
                </SubtleCard>
              </>
            )}

            {/* Images — title + gallery with upload/view/edit/remove */}
            {tabKey === "images" && (
              <>
                <SectionHead icon={ImagesIcon} title="Images" subtitle="Course gallery images." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      Images Content
                    </Text>
                  </CardHeader>
                  <Box p={3}>
                    <Stack gap={4} w="full">
                      <Box>
                        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                          Title
                        </Text>
                        <Input
                          size="xs"
                          value={images.title ?? ""}
                          onChange={(e) => updateSection("Images", "title", e.target.value)}
                          bg="white"
                        />
                      </Box>
                      <Box>
                        <ImageListControl
                          label="Images"
                          addLabel="Add Image"
                          items={images.images ?? []}
                          onChange={(v) => updateSection("Images", "images", v)}
                        />
                      </Box>
                    </Stack>
                  </Box>
                </SubtleCard>
              </>
            )}

            {/* Course Outcome — generic heuristics editor (complex table shape) */}
            {tabKey === "outcome" && (
              <>
                <SectionHead icon={OutcomeIcon} title="Course Outcome" subtitle="Outcome description and faculty table." />
                <StructuredEditorBody
                  data={{ [SECTION_KEYS.outcome]: formData?.[SECTION_KEYS.outcome] }}
                  onChange={(next) => setFormData((prev: any) => ({ ...prev, [SECTION_KEYS.outcome]: next[SECTION_KEYS.outcome] }))}
                />
              </>
            )}
          </Panel>

          <SaveBar
            saving={saving}
            onSave={handleSave}
            label={saving ? "Saving Changes..." : "Save Certificate Courses Content"}
            summary="Changes apply to the public Certificate Courses page once saved."
          />
        </EditorLayout>
      )}
    </Stack>
  );
}
