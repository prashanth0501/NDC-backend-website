import { useEffect, useState } from "react";
import { Box, Input, Spinner, Stack, Text } from "@chakra-ui/react";
import { MdCampaign as BannerIcon, MdForum as ForumIcon } from "react-icons/md";
import { StudioBannerEditor } from "../components/StudioBannerEditor";
import { StringListEditor } from "../components/StringListEditor";
import { getResearchForum, updateResearchForum } from "../services/data.service";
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

// Bespoke studio editor for the /research-forum singleton — same About Us–
// style editor as the other studio pages (cover image + upload/remove
// controls).
//
// Real doc shape (confirmed against the live /api/research-forum payload):
// { BannerSection: {eyebrow, title, subtitle, image}, ResearchForum: {title,
// description:string[], listOfPoints:string[]} }.
const TABS: TabCardSpec[] = [
  { id: "banner", label: "Banner Section", desc: "Page banner", icon: BannerIcon },
  { id: "forum", label: "Research Forum", desc: "Intro & points", icon: ForumIcon },
];

const ROUTE = "/research-forum";

export function ResearchForumPage() {
  const [tabKey, setTabKey] = useState(TABS[0].id);
  const [formData, setFormData] = useState<any>({
    BannerSection: { eyebrow: "", title: "", subtitle: "", image: "" },
    ResearchForum: { title: "", description: [], listOfPoints: [] },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    getResearchForum()
      .then((response: any) => {
        if (response?.data) {
          setFormData((prev: any) => ({ ...prev, ...response.data }));
          setIsEditMode(true);
        }
      })
      .catch((err) => console.error("Error fetching Research Forum data:", err))
      .finally(() => setLoading(false));
  }, []);

  function updateSection(sectionKey: string, field: string, value: any) {
    setFormData((prev: any) => ({ ...prev, [sectionKey]: { ...(prev?.[sectionKey] ?? {}), [field]: value } }));
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await updateResearchForum(formData);
      setSavedAt(Date.now());
      const publicPath = publicPathForRoute(ROUTE);
      if (publicPath) triggerRevalidate(publicPath);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to save data.");
    } finally {
      setSaving(false);
    }
  }

  const forum = formData?.ResearchForum ?? {};

  return (
    <Stack gap={4}>
      <EditorHeader
        icon={ForumIcon}
        eyebrow="Content Manager"
        title="Research Forum"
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
            {/* Banner Section — cover image + eyebrow/title/subtitle */}
            {tabKey === "banner" && (
              <>
                <SectionHead icon={BannerIcon} title="Banner Section" subtitle="Research Forum page banner." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      Banner Section Content
                    </Text>
                  </CardHeader>
                  <Box p={3}>
                    <StudioBannerEditor
                      value={formData?.BannerSection}
                      fields={["eyebrow", "title", "subtitle", "image"]}
                      onChange={(field, value) => updateSection("BannerSection", field, value)}
                    />
                  </Box>
                </SubtleCard>
              </>
            )}

            {/* Research Forum — title, description paragraphs, points list */}
            {tabKey === "forum" && (
              <>
                <SectionHead icon={ForumIcon} title="Research Forum" subtitle="Introduction paragraphs and activity points." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      Research Forum Content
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
                          value={forum.title ?? ""}
                          onChange={(e) => updateSection("ResearchForum", "title", e.target.value)}
                          bg="white"
                        />
                      </Box>
                      <Box>
                        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                          Description Paragraphs
                        </Text>
                        <StringListEditor
                          items={forum.description ?? []}
                          onChange={(v) => updateSection("ResearchForum", "description", v)}
                          addLabel="Add paragraph"
                          multiline
                        />
                      </Box>
                      <Box>
                        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                          Points
                        </Text>
                        <StringListEditor
                          items={forum.listOfPoints ?? []}
                          onChange={(v) => updateSection("ResearchForum", "listOfPoints", v)}
                          addLabel="Add point"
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
            label={saving ? "Saving Changes..." : "Save Research Forum Content"}
            summary="Changes apply to the public Research Forum page once saved."
          />
        </EditorLayout>
      )}
    </Stack>
  );
}
