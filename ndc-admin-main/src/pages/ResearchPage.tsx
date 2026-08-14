import { useEffect, useState } from "react";
import { Box, Input, Spinner, Stack, Text } from "@chakra-ui/react";
import { MdCampaign as BannerIcon, MdScience as PublicationsIcon } from "react-icons/md";
import { StudioBannerEditor } from "../components/StudioBannerEditor";
import { StringListEditor } from "../components/StringListEditor";
import { getResearch, updateResearch } from "../services/data.service";
import { publicPathForRoute } from "../config/publicPathMap";
import { triggerRevalidate } from "../services/revalidate";
import {
  AddButton,
  CardHeader,
  Callout,
  EditorHeader,
  EditorLayout,
  IconBtn,
  Panel,
  SaveBar,
  SectionHead,
  SubtleCard,
  type TabCardSpec,
} from "../components/editorKit";

// Bespoke studio editor for the /research singleton — same About Us–style
// editor as the other studio pages (cover image + upload/remove controls).
//
// Real doc shape (confirmed against the live /api/research payload):
// { BannerSection: {eyebrow, title, subtitle, image},
// ResearchPublications: {title, sections:[{title, points:string[]}]} }.
const TABS: TabCardSpec[] = [
  { id: "banner", label: "Banner Section", desc: "Page banner", icon: BannerIcon },
  { id: "publications", label: "Research Publications", desc: "Publication lists", icon: PublicationsIcon },
];

const ROUTE = "/research";

// Editor for ResearchPublications.sections — [{ title, points: string[] }].
function SectionsPointsEditor({ items, onChange }: { items: any[]; onChange: (items: any[]) => void }) {
  function updateItem(i: number, field: "title" | "points", value: any) {
    onChange(items.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));
  }
  function addItem() {
    onChange([...items, { title: "", points: [] }]);
  }
  function removeItem(i: number) {
    onChange(items.filter((_, idx) => idx !== i));
  }
  return (
    <Stack gap={3}>
      {items.map((s, i) => (
        <SubtleCard key={i} mb={0}>
          <CardHeader justify="space-between">
            <Input
              value={s.title ?? ""}
              onChange={(e) => updateItem(i, "title", e.target.value)}
              bg="white"
              fontWeight={700}
              flex="1"
              placeholder="Section title"
            />
            <IconBtn aria-label="Remove section" tone="danger" onClick={() => removeItem(i)} />
          </CardHeader>
          <Box p={3}>
            <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
              Points
            </Text>
            <StringListEditor items={s.points ?? []} onChange={(v) => updateItem(i, "points", v)} addLabel="Add point" />
          </Box>
        </SubtleCard>
      ))}
      <AddButton dashed size="sm" onClick={addItem}>
        Add Section
      </AddButton>
    </Stack>
  );
}

export function ResearchPage() {
  const [tabKey, setTabKey] = useState(TABS[0].id);
  const [formData, setFormData] = useState<any>({
    BannerSection: { eyebrow: "", title: "", subtitle: "", image: "" },
    ResearchPublications: { title: "", sections: [] },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    getResearch()
      .then((response: any) => {
        if (response?.data) {
          setFormData((prev: any) => ({ ...prev, ...response.data }));
          setIsEditMode(true);
        }
      })
      .catch((err) => console.error("Error fetching Research data:", err))
      .finally(() => setLoading(false));
  }, []);

  function updateSection(sectionKey: string, field: string, value: any) {
    setFormData((prev: any) => ({ ...prev, [sectionKey]: { ...(prev?.[sectionKey] ?? {}), [field]: value } }));
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await updateResearch(formData);
      setSavedAt(Date.now());
      const publicPath = publicPathForRoute(ROUTE);
      if (publicPath) triggerRevalidate(publicPath);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to save data.");
    } finally {
      setSaving(false);
    }
  }

  const publications = formData?.ResearchPublications ?? {};

  return (
    <Stack gap={4}>
      <EditorHeader
        icon={PublicationsIcon}
        eyebrow="Content Manager"
        title="Research"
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
                <SectionHead icon={BannerIcon} title="Banner Section" subtitle="Research page banner." />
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

            {/* Research Publications — title + sectioned point lists */}
            {tabKey === "publications" && (
              <>
                <SectionHead icon={PublicationsIcon} title="Research Publications" subtitle="Publication lists grouped by section." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      Research Publications Content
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
                          value={publications.title ?? ""}
                          onChange={(e) => updateSection("ResearchPublications", "title", e.target.value)}
                          bg="white"
                        />
                      </Box>
                      <SectionsPointsEditor
                        items={publications.sections ?? []}
                        onChange={(v) => updateSection("ResearchPublications", "sections", v)}
                      />
                    </Stack>
                  </Box>
                </SubtleCard>
              </>
            )}
          </Panel>

          <SaveBar
            saving={saving}
            onSave={handleSave}
            label={saving ? "Saving Changes..." : "Save Research Content"}
            summary="Changes apply to the public Research page once saved."
          />
        </EditorLayout>
      )}
    </Stack>
  );
}
