import { useEffect, useState } from "react";
import { Box, Spinner, Stack, Text } from "@chakra-ui/react";
import { MdCampaign as BannerIcon, MdAssignment as ApplyIcon } from "react-icons/md";
import { StudioBannerEditor } from "../components/StudioBannerEditor";
import { ImageControl } from "../components/ImageControl";
import { getApplyNowPage, updateApplyNowPage } from "../services/data.service";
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

// Bespoke studio editor for the /apply-now-page singleton — same About Us–
// style editor as the other studio pages (cover image + upload/remove
// controls).
//
// Real doc shape (confirmed against the live /api/apply-now-page payload):
// { BannerSection: {title, BannerImage, subTitle, image} }.
const TABS: TabCardSpec[] = [
  { id: "banner", label: "Banner Section", desc: "Page banner", icon: BannerIcon },
];

const ROUTE = "/apply-now-page";

export function ApplyNowPage() {
  const [tabKey, setTabKey] = useState(TABS[0].id);
  const [formData, setFormData] = useState<any>({
    BannerSection: { title: "", BannerImage: "", subTitle: "", image: "" },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    getApplyNowPage()
      .then((response: any) => {
        if (response?.data) {
          setFormData((prev: any) => ({ ...prev, ...response.data }));
          setIsEditMode(true);
        }
      })
      .catch((err) => console.error("Error fetching Apply Now data:", err))
      .finally(() => setLoading(false));
  }, []);

  function updateSection(sectionKey: string, field: string, value: any) {
    setFormData((prev: any) => ({ ...prev, [sectionKey]: { ...(prev?.[sectionKey] ?? {}), [field]: value } }));
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await updateApplyNowPage(formData);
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

  return (
    <Stack gap={4}>
      <EditorHeader
        icon={ApplyIcon}
        eyebrow="Content Manager"
        title="Apply Now Page"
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
            {tabKey === "banner" && (
              <>
                <SectionHead icon={BannerIcon} title="Banner Section" subtitle="Apply Now page banner." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      Banner Section Content
                    </Text>
                  </CardHeader>
                  <Box p={3}>
                    <Stack gap={4} w="full">
                      <StudioBannerEditor
                        value={banner}
                        fields={["title", "subTitle", "image"]}
                        onChange={(field, value) => updateSection("BannerSection", field, value)}
                      />
                      <Box maxW="260px">
                        <ImageControl
                          label="Banner Image"
                          value={banner.BannerImage ?? ""}
                          onChange={(url) => updateSection("BannerSection", "BannerImage", url)}
                        />
                      </Box>
                    </Stack>
                  </Box>
                </SubtleCard>
              </>
            )}
          </Panel>

          <SaveBar
            saving={saving}
            onSave={handleSave}
            label={saving ? "Saving Changes..." : "Save Apply Now Content"}
            summary="Changes apply to the public Apply Now page once saved."
          />
        </EditorLayout>
      )}
    </Stack>
  );
}
