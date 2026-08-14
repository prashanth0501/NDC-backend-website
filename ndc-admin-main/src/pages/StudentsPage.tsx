import { useEffect, useState } from "react";
import { Box, Flex, Input, Spinner, Stack, Text, Textarea } from "@chakra-ui/react";
import {
  MdCampaign as BannerIcon,
  MdSupportAgent as MentoringIcon,
  MdGavel as RedressalIcon,
  MdTrendingUp as CareerIcon,
  MdWorkOutline as TrainingIcon,
} from "react-icons/md";
import { ImageControl } from "../components/ImageControl";
import { ImageListControl } from "../components/ImageListControl";
import { StringListEditor } from "../components/StringListEditor";
import { StructuredEditorBody } from "../components/StructuredEditorBody";
import { getStudents, updateStudents } from "../services/data.service";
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
  RowCard,
  SaveBar,
  SectionHead,
  SubtleCard,
  type TabCardSpec,
} from "../components/editorKit";

// Bespoke studio-style editor for the /students singleton — replaces the
// generic JSON tab editor (PageEditor) so the Career Advancement Center and
// Training Placement And Internship Cell sections get a designed editor
// (cover image + title + image lists with upload/view/edit/remove, matching
// the About Us Content pattern) instead of raw URL text rows.
//
// Real doc shape (top-level keys, confirmed against the live /api/students
// payload): { BannerSection: {title, image}, MentoringCell: {title,
// description, GuideLines:{title,points}}, RedRessalCellSection: {title,
// description, sections:[{title, description, list}]},
// CareerAdvancementCenter: {title, image, PlacementPartnersImages:string[],
// sections:[{title, description, list}]}, TrainingPlacementAndInternshipCell:
// {title, description, images:string[], sections:[{title, description,
// list}], facilitiesTable:[{name, role}]} }.
//
// Banner / Mentoring / Redressal keep the heuristics editor (same AutoForm
// rendering as before); the two cell sections are hand-authored below.
const TABS: TabCardSpec[] = [
  { id: "banner", label: "Banner Section", desc: "Page banner", icon: BannerIcon },
  { id: "mentoring", label: "Mentoring Cell", desc: "Mentor guidelines", icon: MentoringIcon },
  { id: "redressal", label: "Redressal Cell Section", desc: "Grievance cell", icon: RedressalIcon },
  { id: "career", label: "Career Advancement Center", desc: "Intro, cover & partners", icon: CareerIcon },
  { id: "training", label: "Training Placement And Internship Cell", desc: "Placement cell", icon: TrainingIcon },
];

const SECTION_KEYS: Record<string, string> = {
  banner: "BannerSection",
  mentoring: "MentoringCell",
  redressal: "RedRessalCellSection",
  career: "CareerAdvancementCenter",
  training: "TrainingPlacementAndInternshipCell",
};

const ROUTE = "/students";

// Editor for `sections: [{ title, description, list }]` arrays — shared by
// Career Advancement Center, Training Placement, and Redressal Cell.
function SectionListEditor({
  items,
  onChange,
  addLabel = "Add Section",
}: {
  items: any[];
  onChange: (items: any[]) => void;
  addLabel?: string;
}) {
  function updateItem(i: number, field: "title" | "description" | "list", value: any) {
    onChange(items.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));
  }
  function addItem() {
    onChange([...items, { title: "", description: "", list: [] }]);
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
            <Stack gap={3}>
              <Box>
                <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                  Description
                </Text>
                <Textarea
                  value={s.description ?? ""}
                  onChange={(e) => updateItem(i, "description", e.target.value)}
                  rows={3}
                  bg="white"
                  placeholder="Description"
                />
              </Box>
              <Box>
                <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                  List
                </Text>
                <StringListEditor items={s.list ?? []} onChange={(v) => updateItem(i, "list", v)} addLabel="Add list item" />
              </Box>
            </Stack>
          </Box>
        </SubtleCard>
      ))}
      <AddButton dashed size="sm" onClick={addItem}>
        {addLabel}
      </AddButton>
    </Stack>
  );
}

// Editor for `facilitiesTable: [{ name, role }]` (Training Placement cell).
function FacilitiesEditor({ items, onChange }: { items: any[]; onChange: (items: any[]) => void }) {
  function updateItem(i: number, field: "name" | "role", value: string) {
    onChange(items.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));
  }
  function addItem() {
    onChange([...items, { name: "", role: "" }]);
  }
  function removeItem(i: number) {
    onChange(items.filter((_, idx) => idx !== i));
  }
  return (
    <Stack gap={2}>
      {items.map((m, i) => (
        <RowCard key={i} align="flex-start" wrap="wrap" mb={0}>
          <Stack flex="1" minW="180px" gap={2}>
            <Input value={m.name ?? ""} onChange={(e) => updateItem(i, "name", e.target.value)} placeholder="Name" size="sm" bg="white" />
          </Stack>
          <Stack flex="1" minW="180px" gap={2}>
            <Input value={m.role ?? ""} onChange={(e) => updateItem(i, "role", e.target.value)} placeholder="Role" size="sm" bg="white" />
          </Stack>
          <IconBtn aria-label="Remove member" tone="danger" onClick={() => removeItem(i)} />
        </RowCard>
      ))}
      <AddButton dashed size="sm" onClick={addItem}>
        Add Member
      </AddButton>
    </Stack>
  );
}

export function StudentsPage() {
  const [tabKey, setTabKey] = useState(TABS[0].id);
  const [formData, setFormData] = useState<any>({
    BannerSection: { title: "", image: "" },
    MentoringCell: { title: "", description: "", GuideLines: { title: "", points: [] } },
    RedRessalCellSection: { title: "", description: "", sections: [] },
    CareerAdvancementCenter: { title: "", image: "", PlacementPartnersImages: [], sections: [] },
    TrainingPlacementAndInternshipCell: { title: "", description: "", images: [], sections: [], facilitiesTable: [] },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    getStudents()
      .then((response: any) => {
        if (response?.data) {
          setFormData((prev: any) => ({ ...prev, ...response.data }));
          setIsEditMode(true);
        }
      })
      .catch((err) => console.error("Error fetching Students data:", err))
      .finally(() => setLoading(false));
  }, []);

  function updateSection(sectionKey: string, field: string, value: any) {
    setFormData((prev: any) => ({ ...prev, [sectionKey]: { ...(prev?.[sectionKey] ?? {}), [field]: value } }));
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await updateStudents(formData);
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
  const cac = formData?.CareerAdvancementCenter ?? {};
  const training = formData?.TrainingPlacementAndInternshipCell ?? {};

  return (
    <Stack gap={4}>
      <EditorHeader
        icon={CareerIcon}
        eyebrow="Content Manager"
        title="Students"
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
            {/* Heuristics-driven tabs (Mentoring / Redressal) — same AutoForm
                rendering as the previous generic editor. */}
            {(tabKey === "mentoring" || tabKey === "redressal") && (
              <>
                <SectionHead
                  icon={TABS.find((t) => t.id === tabKey)?.icon}
                  title={TABS.find((t) => t.id === tabKey)?.label ?? ""}
                />
                <StructuredEditorBody
                  data={{ [SECTION_KEYS[tabKey]]: formData?.[SECTION_KEYS[tabKey]] }}
                  onChange={(next) => setFormData((prev: any) => ({ ...prev, [SECTION_KEYS[tabKey]]: next[SECTION_KEYS[tabKey]] }))}
                />
              </>
            )}

            {/* Banner Section — same studio layout as the Career Advancement
                Center editor: cover image left, title right. */}
            {tabKey === "banner" && (
              <>
                <SectionHead icon={BannerIcon} title="Banner Section" subtitle="Students page banner title and cover image." />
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

            {/* Career Advancement Center — redesigned after the About Us
                Content editor: cover image left, title + placement partner
                images (upload/view/edit/remove) + sections right. */}
            {tabKey === "career" && (
              <>
                <SectionHead icon={CareerIcon} title="Career Advancement Center" subtitle="Intro, cover image and placement partner logos." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      Career Advancement Center Content
                    </Text>
                  </CardHeader>
                  <Box p={3}>
                    <Stack gap={4} w="full">
                      {/* Cover image + title in one compact row */}
                      <Flex gap={3} align="flex-start" direction={{ base: "column", md: "row" }}>
                        <Box flex="0 0 180px" w={{ base: "full", md: "180px" }}>
                          <ImageControl
                            label="Cover Image"
                            value={cac.image ?? ""}
                            onChange={(url) => updateSection("CareerAdvancementCenter", "image", url)}
                          />
                        </Box>
                        <Stack flex="1" gap={2} w="full" minW={0} justify="center">
                          <Box>
                            <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                              Title
                            </Text>
                            <Input
                              size="xs"
                              value={cac.title ?? ""}
                              onChange={(e) => updateSection("CareerAdvancementCenter", "title", e.target.value)}
                              bg="white"
                            />
                          </Box>
                        </Stack>
                      </Flex>

                      {/* Placement partners — full width, 5 per row */}
                      <Box>
                        <ImageListControl
                          label="Placement Partners Images"
                          addLabel="Add Placement Partners Image"
                          items={cac.PlacementPartnersImages ?? []}
                          onChange={(v) => updateSection("CareerAdvancementCenter", "PlacementPartnersImages", v)}
                        />
                      </Box>

                      <Box>
                        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                          Sections
                        </Text>
                        <SectionListEditor
                          items={cac.sections ?? []}
                          onChange={(v) => updateSection("CareerAdvancementCenter", "sections", v)}
                          addLabel="Add Section"
                        />
                      </Box>
                    </Stack>
                  </Box>
                </SubtleCard>
              </>
            )}

            {/* Training Placement And Internship Cell */}
            {tabKey === "training" && (
              <>
                <SectionHead icon={TrainingIcon} title="Training Placement And Internship Cell" subtitle="Placement cell intro, images, sections and coordinators." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      Training Placement And Internship Cell Content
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
                          value={training.title ?? ""}
                          onChange={(e) => updateSection("TrainingPlacementAndInternshipCell", "title", e.target.value)}
                          bg="white"
                        />
                      </Box>
                      <Box>
                        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                          Description
                        </Text>
                        <Textarea
                          value={training.description ?? ""}
                          onChange={(e) => updateSection("TrainingPlacementAndInternshipCell", "description", e.target.value)}
                          rows={4}
                          bg="white"
                        />
                      </Box>
                      <Box>
                        <ImageListControl
                          label="Images"
                          addLabel="Add Image"
                          items={training.images ?? []}
                          onChange={(v) => updateSection("TrainingPlacementAndInternshipCell", "images", v)}
                        />
                      </Box>
                      <Box>
                        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                          Sections
                        </Text>
                        <SectionListEditor
                          items={training.sections ?? []}
                          onChange={(v) => updateSection("TrainingPlacementAndInternshipCell", "sections", v)}
                          addLabel="Add Section"
                        />
                      </Box>
                      <Box>
                        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                          Facilities Table
                        </Text>
                        <FacilitiesEditor
                          items={training.facilitiesTable ?? []}
                          onChange={(v) => updateSection("TrainingPlacementAndInternshipCell", "facilitiesTable", v)}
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
            label={saving ? "Saving Changes..." : "Save Students Content"}
            summary="Changes apply to the public Students page once saved."
          />
        </EditorLayout>
      )}
    </Stack>
  );
}
