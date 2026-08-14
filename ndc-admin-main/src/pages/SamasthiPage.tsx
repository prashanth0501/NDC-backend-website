import { useEffect, useState } from "react";
import { Box, Input, Spinner, Stack, Text, Textarea, Flex, Grid } from "@chakra-ui/react";
import {
  MdMenuBook as SamasthiIcon,
  MdImage as ImageIcon,
  MdDescription as ContentIcon,
} from "react-icons/md";
import { ImageControl } from "../components/ImageControl";
import { FileControl } from "../components/FileControl";
import { getSamashti, updateSamashti } from "../services/data.service";
import {
  AddButton,
  Callout,
  EditorHeader,
  EditorLayout,
  IconBtn,
  Panel,
  SaveBar,
  SectionHead,
  SubtleCard,
  CardHeader,
  type TabCardSpec,
} from "../components/editorKit";

const SAMASTHI_TABS: TabCardSpec[] = [
  { id: "hero", label: "Hero Section", icon: SamasthiIcon },
  { id: "about", label: "About Section", icon: ContentIcon },
  { id: "editions", label: "Editions", icon: ImageIcon },
];

export function SamasthiPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [tabKey, setTabKey] = useState(SAMASTHI_TABS[0].id);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getSamashti()
      .then((res) => setData(res?.data ?? {}))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Extract common sections mapped to the frontend expectations
  const BannerSection = data?.BannerSection ?? {};
  const About = data?.About ?? {};
  const EditionsObject = data?.Editions ?? {};
  const Editions: any[] = Array.isArray(EditionsObject?.Editions) ? EditionsObject.Editions : [];

  const aboutDescriptionStr = Array.isArray(About?.description) 
    ? About.description.join('\n\n') 
    : (About?.description || "");

  // Update functions
  function updateBannerField(field: string, value: any) {
    setData((prev: any) => ({ ...prev, BannerSection: { ...(prev?.BannerSection ?? {}), [field]: value } }));
  }

  function updateAboutField(field: string, value: any) {
    setData((prev: any) => ({ ...prev, About: { ...(prev?.About ?? {}), [field]: value } }));
  }

  function updateAboutDescription(value: string) {
    setData((prev: any) => ({ ...prev, About: { ...(prev?.About ?? {}), description: value.split('\n\n') } }));
  }

  function updateEditions(next: any[]) {
    setData((prev: any) => ({ 
      ...prev, 
      Editions: { 
        ...(prev?.Editions ?? {}), 
        Editions: next 
      } 
    }));
  }

  function updateEditionField(i: number, field: string, value: any) {
    updateEditions(Editions.map((e, idx) => (idx === i ? { ...e, [field]: value } : e)));
  }

  function addEdition() {
    updateEditions([...Editions, { title: "", date: "", imageUrl: "", pdfUrl: "" }]);
  }

  function removeEdition(i: number) {
    updateEditions(Editions.filter((_, idx) => idx !== i));
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await updateSamashti(data);
      setSavedAt(Date.now());
    } catch (err: any) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Stack gap={6}>
      <EditorHeader
        icon={SamasthiIcon}
        eyebrow="Content Manager"
        title="Samasthi"
        subtitle="Manage the Samasthi festival and cultural activities page."
        stats={[
          { value: Editions.length, label: "Editions" }
        ]}
        mode={savedAt ? "edit" : undefined}
      />
      {error && <Callout tone="error">{error}</Callout>}
      {savedAt && <Callout tone="success">Saved.</Callout>}

      {loading ? (
        <Flex justify="center" align="center" minH="400px">
          <Spinner size="xl" color="brand.orange" />
        </Flex>
      ) : (
        <EditorLayout tabs={SAMASTHI_TABS} activeTab={tabKey} onChange={setTabKey}>
          <Panel p={5}>
          {/* Hero Section */}
          {tabKey === "hero" && (
          <>
            <SectionHead icon={SamasthiIcon} title="Hero Section" subtitle="Main banner and title" />
            <SubtleCard>
              <CardHeader>
                <Text fontWeight={700} color="brand.navy">
                  Hero Section
                </Text>
              </CardHeader>
              <Box p={3}>
                <Flex gap={3} align="flex-start" direction={{ base: "column", md: "row" }}>
                  <Box flex="0 0 180px" w={{ base: "full", md: "180px" }}>
                    <ImageControl label="Banner Image" value={BannerSection.image ?? ""} onChange={(url) => updateBannerField("image", url)} />
                  </Box>
                  <Stack flex="1" gap={2} w="full">
                    <Box>
                      <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                        Page Title
                      </Text>
                      <Input size="xs" value={BannerSection.title ?? ""} onChange={(e) => updateBannerField("title", e.target.value)} bg="white" />
                    </Box>
                  </Stack>
                </Flex>
              </Box>
            </SubtleCard>
          </>
          )}

          {/* About Section */}
          {tabKey === "about" && (
          <>
            <SectionHead icon={ContentIcon} title="About Section" subtitle="Details about Samashti" />
            <Stack gap={5}>
              <Box>
                <Text fontSize="xs" fontWeight={600} color="gray.500" mb={1}>
                  Title
                </Text>
                <Input value={About.title ?? ""} onChange={(e) => updateAboutField("title", e.target.value)} bg="white" />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight={600} color="gray.500" mb={1}>
                  Description (Use double line breaks for new paragraphs)
                </Text>
                <Textarea value={aboutDescriptionStr} onChange={(e) => updateAboutDescription(e.target.value)} rows={6} bg="white" />
              </Box>
            </Stack>
          </>
          )}

          {/* Editions */}
          {tabKey === "editions" && (
          <>
            <SectionHead icon={ImageIcon} title="Editions" subtitle="Manage magazine volumes and PDFs" />
            <Grid templateColumns={{ base: "1fr", "2xl": "repeat(2, 1fr)" }} gap={4}>
              {Editions.map((edition, i) => (
                <SubtleCard key={i}>
                  <Box p={5}>
                    <Flex align="center" justify="space-between" mb={4}>
                      <Flex align="center" gap={3}>
                        <Flex align="center" justify="center" w="10" h="10" borderRadius="lg" bg="brand.navy" color="white" fontWeight={800} fontSize="sm">
                          {i + 1}
                        </Flex>
                        <Text fontWeight={800} color="brand.navy" fontSize="md">
                          Edition {i + 1}
                        </Text>
                      </Flex>
                      <IconBtn aria-label="Delete edition" tone="danger" onClick={() => removeEdition(i)} />
                    </Flex>
                    
                    <Flex gap={5} direction={{ base: "column", md: "row" }} align="flex-start">
                      <Box flex="0 0 160px" w={{ base: "full", md: "160px" }}>
                        <Text fontSize="xs" fontWeight={700} color="gray.500" mb={2} letterSpacing="0.05em">
                          COVER IMAGE
                        </Text>
                        <ImageControl label="" value={edition.imageUrl ?? ""} onChange={(url) => updateEditionField(i, "imageUrl", url)} />
                      </Box>
                      
                      <Stack flex="1" gap={4} w="full">
                        <Box>
                          <Text fontSize="xs" fontWeight={700} color="gray.500" mb={2} letterSpacing="0.05em">
                            TITLE
                          </Text>
                          <Input value={edition.title ?? ""} onChange={(e) => updateEditionField(i, "title", e.target.value)} bg="white" placeholder="e.g. Samashti Edition 1" />
                        </Box>
                        <Box>
                          <Text fontSize="xs" fontWeight={700} color="gray.500" mb={2} letterSpacing="0.05em">
                            DATE
                          </Text>
                          <Input value={edition.date ?? ""} onChange={(e) => updateEditionField(i, "date", e.target.value)} bg="white" placeholder="e.g. July to Sep -2022- Volume 1" />
                        </Box>
                        <Box>
                          <Text fontSize="xs" fontWeight={700} color="gray.500" mb={2} letterSpacing="0.05em">
                            PDF FILE
                          </Text>
                          <FileControl label="" value={edition.pdfUrl ?? ""} onChange={(url) => updateEditionField(i, "pdfUrl", url)} />
                        </Box>
                      </Stack>
                    </Flex>
                  </Box>
                </SubtleCard>
              ))}
            </Grid>
            <Box mt={4}>
              <AddButton dashed size="sm" onClick={addEdition}>
                Add Edition
              </AddButton>
            </Box>
          </>
          )}
          </Panel>

          <SaveBar
            saving={saving}
            onSave={handleSave}
            label={saving ? "Saving..." : "Save Changes"}
            summary="Changes apply to the public Samasthi page once saved."
          />
        </EditorLayout>
      )}
    </Stack>
  );
}
