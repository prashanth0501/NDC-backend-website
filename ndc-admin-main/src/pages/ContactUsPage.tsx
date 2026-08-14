import { useEffect, useState } from "react";
import { Box, Flex, Input, Spinner, Stack, Text } from "@chakra-ui/react";
import {
  MdCampaign as BannerIcon,
  MdContactMail as DetailsIcon,
  MdLock as PortalsIcon,
  MdMap as MapIcon,
} from "react-icons/md";
import { ImageControl } from "../components/ImageControl";
import { StringListEditor } from "../components/StringListEditor";
import { StructuredEditorBody } from "../components/StructuredEditorBody";
import { getContactUsPage, updateContactUsPage } from "../services/data.service";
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

// Bespoke studio editor for the /contact-us-page singleton — the Banner
// Section and Contact Details tabs get the About Us–style editor (cover
// image + upload/remove controls) instead of the generic JSON form.
//
// Real doc shape (confirmed against the live /api/contact-us-page payload):
// { BannerSection: {title, image}, contactDetails: {image,
// details:[{title, points:string[]}]}, LoginPortals: [{title, url, image}],
// MAP: {BannerMap, AdderssMAP, MapLink} }.
const TABS: TabCardSpec[] = [
  { id: "banner", label: "Banner Section", desc: "Page banner", icon: BannerIcon },
  { id: "details", label: "Contact Details", desc: "Intro & address blocks", icon: DetailsIcon },
  { id: "portals", label: "Login Portals", desc: "Portal cards", icon: PortalsIcon },
  { id: "map", label: "Map", desc: "Map images & link", icon: MapIcon },
];

const SECTION_KEYS: Record<string, string> = {
  banner: "BannerSection",
  details: "contactDetails",
  portals: "LoginPortals",
  map: "MAP",
};

const ROUTE = "/contact-us-page";

// Editor for contactDetails.details — [{ title, points: string[] }] blocks.
function DetailsListEditor({ items, onChange }: { items: any[]; onChange: (items: any[]) => void }) {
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
      {items.map((d, i) => (
        <SubtleCard key={i} mb={0}>
          <CardHeader justify="space-between">
            <Input
              value={d.title ?? ""}
              onChange={(e) => updateItem(i, "title", e.target.value)}
              bg="white"
              fontWeight={700}
              flex="1"
              placeholder="Block title"
            />
            <IconBtn aria-label="Remove block" tone="danger" onClick={() => removeItem(i)} />
          </CardHeader>
          <Box p={3}>
            <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
              Points
            </Text>
            <StringListEditor items={d.points ?? []} onChange={(v) => updateItem(i, "points", v)} addLabel="Add point" />
          </Box>
        </SubtleCard>
      ))}
      <AddButton dashed size="sm" onClick={addItem}>
        Add Contact Block
      </AddButton>
    </Stack>
  );
}

export function ContactUsPage() {
  const [tabKey, setTabKey] = useState(TABS[0].id);
  const [formData, setFormData] = useState<any>({
    BannerSection: { title: "", image: "" },
    contactDetails: { image: "", details: [] },
    LoginPortals: [],
    MAP: { BannerMap: "", AdderssMAP: "", MapLink: "" },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    getContactUsPage()
      .then((response: any) => {
        if (response?.data) {
          setFormData((prev: any) => ({ ...prev, ...response.data }));
          setIsEditMode(true);
        }
      })
      .catch((err) => console.error("Error fetching Contact Us data:", err))
      .finally(() => setLoading(false));
  }, []);

  function updateSection(sectionKey: string, field: string, value: any) {
    setFormData((prev: any) => ({ ...prev, [sectionKey]: { ...(prev?.[sectionKey] ?? {}), [field]: value } }));
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await updateContactUsPage(formData);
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
  const details = formData?.contactDetails ?? {};

  return (
    <Stack gap={4}>
      <EditorHeader
        icon={DetailsIcon}
        eyebrow="Content Manager"
        title="Contact Us Page"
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
                <SectionHead icon={BannerIcon} title="Banner Section" subtitle="Contact Us page banner." />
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

            {/* Contact Details — image left, contact blocks right */}
            {tabKey === "details" && (
              <>
                <SectionHead icon={DetailsIcon} title="Contact Details" subtitle="Intro image and contact/address blocks." />
                <SubtleCard>
                  <CardHeader>
                    <Text fontWeight={700} color="brand.navy">
                      Contact Details Content
                    </Text>
                  </CardHeader>
                  <Box p={3}>
                    <Flex gap={3} align="flex-start" direction={{ base: "column", md: "row" }}>
                      <Box flex="0 0 180px" w={{ base: "full", md: "180px" }}>
                        <ImageControl
                          label="Image"
                          value={details.image ?? ""}
                          onChange={(url) => updateSection("contactDetails", "image", url)}
                        />
                      </Box>
                      <Stack flex="1" gap={2} w="full" minW={0}>
                        <DetailsListEditor
                          items={details.details ?? []}
                          onChange={(v) => updateSection("contactDetails", "details", v)}
                        />
                      </Stack>
                    </Flex>
                  </Box>
                </SubtleCard>
              </>
            )}

            {/* Login Portals + Map — generic heuristics editor (already renders
                image fields with ImageControl and MapLink with the map control) */}
            {(tabKey === "portals" || tabKey === "map") && (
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
          </Panel>

          <SaveBar
            saving={saving}
            onSave={handleSave}
            label={saving ? "Saving Changes..." : "Save Contact Us Content"}
            summary="Changes apply to the public Contact Us page once saved."
          />
        </EditorLayout>
      )}
    </Stack>
  );
}
