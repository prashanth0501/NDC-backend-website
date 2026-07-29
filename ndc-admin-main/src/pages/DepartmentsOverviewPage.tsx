import { useEffect, useState } from "react";
import { Box, Flex, Grid, Input, Spinner, Stack, Text, Textarea } from "@chakra-ui/react";
import {
  MdApartment as DeptIcon,
  MdImage as BannerIcon,
  MdSchool as ProgrammesIcon,
  MdPublic as CollabIcon,
  MdWorkspacePremium as CoursesIcon,
  MdTranslate as LanguageIcon,
  MdRecordVoiceOver as HodIcon,
  MdGroups as FacultyIcon,
  MdScience as ResearchIcon,
} from "react-icons/md";
import { ImageControl } from "../components/ImageControl";
import { humanize } from "../components/fieldHeuristics";
import { getPage, putPage } from "../services/data.service";
import { API_ROUTES } from "../services/route";
import { triggerRevalidate } from "../services/revalidate";
import { publicPathForRoute } from "../config/publicPathMap";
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

// Bespoke studio-style editor for the /departments-page singleton — the
// public Departments overview page. Real doc shape (confirmed via GET
// /departments-page): { BannerSection: {title,image}, Programmes:
// {title,description,image}, International_Collaboration: {title,image,
// Details:[{title,descriptions:string[]}]}, Professional_Courses: {title,
// TabsSection:[{TabName,points:string[]}]}, Language_Department: {title,
// AboutDescription:string[], VisionMission:{title,sections:[{title,
// description,points[]}]}, AccordienSection:[{title,ListPoints:string[]}]},
// Message_From_Hods: {title, Hods:[{TabName,name,designation,message,
// image}]}, Faculty_And_Publications: {title, Department_Faculties:
// {TabName,columns,Rows:[...]}, Books_Published: {TabName,columns,
// TableRow:[...]}}, Research_And_Awards: {title, Sections:[{TabName,
// ListPoints:string[]}]} }.
//
// Tab layout (TabCardGrid) replaces the old flat single-scroll AutoForm page
// — same "studio" pattern as NCET's admin departments-page editors
// (GlobalDepartmentEditor.js / DepartmentDetailsEditor.js), rebuilt in
// Chakra v3 with this app's own navy/orange tokens and NDC's real content
// (NCET's tab set — Hero/Browse/Why/Empowering — doesn't apply here; NDC's
// actual 8 sections are used instead).
//
// Faculty & Publications has two differently-shaped tables (one keyed
// "Rows", one "TableRow", with different field names per row) — rather than
// hard-coding both, RecordsTableEditor below handles any {TabName, columns,
// <rows array under whatever key it uses>} shape generically, rendering one
// input per field actually present on each row.

const TABS: TabCardSpec[] = [
  { id: "banner", label: "Banner", desc: "Top hero", icon: BannerIcon },
  { id: "programmes", label: "Programmes", desc: "Intro block", icon: ProgrammesIcon },
  { id: "collaboration", label: "Global Ties", desc: "Int'l collabs", icon: CollabIcon },
  { id: "courses", label: "Pro Courses", desc: "CA / CMA / etc.", icon: CoursesIcon },
  { id: "language", label: "Language Dept", desc: "Vision & aims", icon: LanguageIcon },
  { id: "hods", label: "HOD Messages", desc: "Per-language HODs", icon: HodIcon },
  { id: "faculty", label: "Faculty", desc: "Staff & books", icon: FacultyIcon },
  { id: "research", label: "Research", desc: "Papers & awards", icon: ResearchIcon },
];

const ROUTE = API_ROUTES.DEPARTMENTS_PAGE.GET;

function StringListEditor({
  items,
  onChange,
  addLabel = "Add item",
  placeholder,
  multiline = false,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  addLabel?: string;
  placeholder?: string;
  multiline?: boolean;
}) {
  function updateItem(i: number, value: string) {
    const next = [...items];
    next[i] = value;
    onChange(next);
  }
  function addItem() {
    onChange([...items, ""]);
  }
  function removeItem(i: number) {
    onChange(items.filter((_, idx) => idx !== i));
  }
  return (
    <Stack gap={2}>
      {items.map((item, i) => (
        <RowCard key={i} align={multiline ? "flex-start" : "center"} mb={0}>
          {multiline ? (
            <Textarea value={item} onChange={(e) => updateItem(i, e.target.value)} rows={2} bg="white" border="none" px={0} flex="1" />
          ) : (
            <Input value={item} onChange={(e) => updateItem(i, e.target.value)} bg="white" size="sm" flex="1" placeholder={placeholder} />
          )}
          <IconBtn aria-label="Remove item" tone="danger" confirm={false} onClick={() => removeItem(i)} />
        </RowCard>
      ))}
      <AddButton dashed size="xs" onClick={addItem}>
        {addLabel}
      </AddButton>
    </Stack>
  );
}

function findRowsKey(table: any): string {
  if (!table) return "Rows";
  const arrKey = Object.keys(table).find((k) => k !== "columns" && Array.isArray(table[k]));
  return arrKey || "Rows";
}

function RecordsTableEditor({ table, onChange }: { table: any; onChange: (t: any) => void }) {
  const rowsKey = findRowsKey(table);
  const columns: string[] = table?.columns ?? [];
  const rows: any[] = table?.[rowsKey] ?? [];

  function updateField(field: string, value: any) {
    onChange({ ...table, [field]: value });
  }
  function updateRow(i: number, key: string, value: string) {
    updateField(
      rowsKey,
      rows.map((r, idx) => (idx === i ? { ...r, [key]: value } : r))
    );
  }
  function addRow() {
    const sample = rows[0] ?? { Slno: "" };
    const blank = Object.fromEntries(Object.keys(sample).map((k) => [k, ""]));
    updateField(rowsKey, [...rows, blank]);
  }
  function removeRow(i: number) {
    updateField(
      rowsKey,
      rows.filter((_, idx) => idx !== i)
    );
  }

  return (
    <Stack gap={4}>
      <Grid templateColumns={{ base: "1fr", md: "1fr 2fr" }} gap={4} alignItems="flex-start">
        <Box>
          <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1} textTransform="uppercase">
            Table Name
          </Text>
          <Input value={table?.TabName ?? ""} onChange={(e) => updateField("TabName", e.target.value)} bg="gray.50" size="xs" fontWeight={600} />
        </Box>
        <Box>
          <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1} textTransform="uppercase">
            Column Headers
          </Text>
          <StringListEditor items={columns} onChange={(v) => updateField("columns", v)} addLabel="Add column" />
        </Box>
      </Grid>
      
      <Box>
        <Text fontSize="11px" fontWeight={700} color="brand.navy" mb={2} textTransform="uppercase">
          Rows ({rows.length})
        </Text>
        <Flex wrap="wrap" gap={3} maxH="440px" overflowY="auto" pr={1} mb={2}>
          {rows.map((row, i) => (
            <Box key={i} w={{ base: "full", xl: "calc(50% - 6px)" }} bg="gray.50" p={3} borderRadius="lg" border="1px solid" borderColor="gray.100" transition="all 0.2s" _hover={{ borderColor: "brand.orange", boxShadow: "sm" }}>
              <Flex justify="space-between" align="center" mb={2} borderBottom="1px solid" borderColor="gray.200" pb={2}>
                <Text fontWeight={700} fontSize="11px" color="brand.navy">
                  ROW {i + 1}
                </Text>
                <IconBtn aria-label="Remove row" tone="danger" onClick={() => removeRow(i)} />
              </Flex>
              <Grid templateColumns={{ base: "1fr", sm: "1fr 1fr" }} gap={2}>
                {Object.keys(row).map((key) => (
                  <Box key={key}>
                    <Text fontSize="9px" fontWeight={700} color="gray.400" mb={1} textTransform="uppercase" letterSpacing="0.05em">
                      {humanize(key)}
                    </Text>
                    <Input value={row[key] ?? ""} onChange={(e) => updateRow(i, key, e.target.value)} size="xs" bg="white" />
                  </Box>
                ))}
              </Grid>
            </Box>
          ))}
          <Box w="full" mt={1}>
            <AddButton dashed size="sm" onClick={addRow} borderRadius="full" px={5}>
              Add Row
            </AddButton>
          </Box>
        </Flex>
      </Box>
    </Stack>
  );
}

export function DepartmentsOverviewPage() {
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getPage(ROUTE)
      .then((res) => setData(res?.data ?? {}))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const banner = data?.BannerSection ?? {};
  const programmes = data?.Programmes ?? {};
  const collab = data?.International_Collaboration ?? {};
  const details: any[] = collab.Details ?? [];
  const courses = data?.Professional_Courses ?? {};
  const tabsSection: any[] = courses.TabsSection ?? [];
  const lang = data?.Language_Department ?? {};
  const aboutDescription: string[] = lang.AboutDescription ?? [];
  const visionMission = lang.VisionMission ?? {};
  const vmSections: any[] = visionMission.sections ?? [];
  const accordionSections: any[] = lang.AccordienSection ?? [];
  const hodsSection = data?.Message_From_Hods ?? {};
  const hods: any[] = hodsSection.Hods ?? [];
  const facPub = data?.Faculty_And_Publications ?? {};
  const research = data?.Research_And_Awards ?? {};
  const researchSections: any[] = research.Sections ?? [];

  function updateBannerField(field: "title" | "image", value: string) {
    setData((prev: any) => ({ ...prev, BannerSection: { ...(prev?.BannerSection ?? {}), [field]: value } }));
  }
  function updateProgrammesField(field: "title" | "description" | "image", value: string) {
    setData((prev: any) => ({ ...prev, Programmes: { ...(prev?.Programmes ?? {}), [field]: value } }));
  }

  function updateCollabField(field: "title" | "image" | "Details", value: any) {
    setData((prev: any) => ({ ...prev, International_Collaboration: { ...(prev?.International_Collaboration ?? {}), [field]: value } }));
  }
  function updateDetailField(i: number, field: "title" | "descriptions", value: any) {
    updateCollabField(
      "Details",
      details.map((d, idx) => (idx === i ? { ...d, [field]: value } : d))
    );
  }
  function addDetail() {
    updateCollabField("Details", [...details, { title: "", descriptions: [] }]);
  }
  function removeDetail(i: number) {
    updateCollabField(
      "Details",
      details.filter((_, idx) => idx !== i)
    );
  }

  function updateCoursesField(field: "title" | "TabsSection", value: any) {
    setData((prev: any) => ({ ...prev, Professional_Courses: { ...(prev?.Professional_Courses ?? {}), [field]: value } }));
  }
  function updateCourseTabField(i: number, field: "TabName" | "points", value: any) {
    updateCoursesField(
      "TabsSection",
      tabsSection.map((t, idx) => (idx === i ? { ...t, [field]: value } : t))
    );
  }
  function addCourseTab() {
    updateCoursesField("TabsSection", [...tabsSection, { TabName: "", points: [] }]);
  }
  function removeCourseTab(i: number) {
    updateCoursesField(
      "TabsSection",
      tabsSection.filter((_, idx) => idx !== i)
    );
  }

  function updateLangField(field: "title" | "AboutDescription" | "VisionMission" | "AccordienSection", value: any) {
    setData((prev: any) => ({ ...prev, Language_Department: { ...(prev?.Language_Department ?? {}), [field]: value } }));
  }
  function updateVmField(field: "title" | "sections", value: any) {
    updateLangField("VisionMission", { ...visionMission, [field]: value });
  }
  function updateVmSection(i: number, field: "title" | "description" | "points", value: any) {
    updateVmField(
      "sections",
      vmSections.map((s, idx) => (idx === i ? { ...s, [field]: value } : s))
    );
  }
  function addVmSection() {
    updateVmField("sections", [...vmSections, { title: "", description: "", points: [] }]);
  }
  function removeVmSection(i: number) {
    updateVmField(
      "sections",
      vmSections.filter((_, idx) => idx !== i)
    );
  }
  function updateAccordionItem(i: number, field: "title" | "ListPoints", value: any) {
    updateLangField(
      "AccordienSection",
      accordionSections.map((a, idx) => (idx === i ? { ...a, [field]: value } : a))
    );
  }
  function addAccordionItem() {
    updateLangField("AccordienSection", [...accordionSections, { title: "", ListPoints: [] }]);
  }
  function removeAccordionItem(i: number) {
    updateLangField(
      "AccordienSection",
      accordionSections.filter((_, idx) => idx !== i)
    );
  }

  function updateHodsField(field: "title" | "Hods", value: any) {
    setData((prev: any) => ({ ...prev, Message_From_Hods: { ...(prev?.Message_From_Hods ?? {}), [field]: value } }));
  }
  function updateHodItem(i: number, field: "TabName" | "name" | "designation" | "message" | "image", value: string) {
    updateHodsField(
      "Hods",
      hods.map((h, idx) => (idx === i ? { ...h, [field]: value } : h))
    );
  }
  function addHod() {
    updateHodsField("Hods", [...hods, { TabName: "", name: "", designation: "", message: "", image: "" }]);
  }
  function removeHod(i: number) {
    updateHodsField(
      "Hods",
      hods.filter((_, idx) => idx !== i)
    );
  }

  function updateFacPubField(field: "title" | "Department_Faculties" | "Books_Published", value: any) {
    setData((prev: any) => ({ ...prev, Faculty_And_Publications: { ...(prev?.Faculty_And_Publications ?? {}), [field]: value } }));
  }

  function updateResearchField(field: "title" | "Sections", value: any) {
    setData((prev: any) => ({ ...prev, Research_And_Awards: { ...(prev?.Research_And_Awards ?? {}), [field]: value } }));
  }
  function updateResearchSection(i: number, field: "TabName" | "ListPoints", value: any) {
    updateResearchField(
      "Sections",
      researchSections.map((s, idx) => (idx === i ? { ...s, [field]: value } : s))
    );
  }
  function addResearchSection() {
    updateResearchField("Sections", [...researchSections, { TabName: "", ListPoints: [] }]);
  }
  function removeResearchSection(i: number) {
    updateResearchField(
      "Sections",
      researchSections.filter((_, idx) => idx !== i)
    );
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await putPage(ROUTE, data);
      setSavedAt(Date.now());
      const publicPath = publicPathForRoute(ROUTE);
      if (publicPath) triggerRevalidate(publicPath);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  }

  const activeTabSpec = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <Stack gap={4}>
      <EditorHeader
        icon={DeptIcon}
        eyebrow="Departments"
        title="Departments Page Studio"
        subtitle="Manage the hero, programme categories, and every section of the public Departments landing page."
        stats={[
          { value: tabsSection.length, label: "Pro Courses" },
          { value: hods.length, label: "HODs" },
        ]}
        mode={savedAt ? "edit" : undefined}
      />
      {error && <Callout tone="error">{error}</Callout>}
      {savedAt && <Callout tone="success">Saved.</Callout>}

      {loading ? (
        <Spinner size="md" />
      ) : (
        <EditorLayout tabs={TABS} activeTab={activeTab} onChange={setActiveTab}>
          <Panel p={5} overflow="visible">
            <SectionHead icon={activeTabSpec.icon} title={activeTabSpec.label} subtitle={activeTabSpec.desc} />
            {activeTab === "banner" && (
              <Flex gap={4} align="flex-start">
                <Box w="180px" flexShrink={0} position="sticky" top="90px">
                  <ImageControl label="Banner Image" value={banner.image ?? ""} onChange={(url) => updateBannerField("image", url)} />
                </Box>
                <Stack gap={3} flex="1">
                  <Box>
                    <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                      Title
                    </Text>
                    <Input size="xs" value={banner.title ?? ""} onChange={(e) => updateBannerField("title", e.target.value)} bg="white" />
                  </Box>
                </Stack>
              </Flex>
            )}

            {activeTab === "programmes" && (
              <Flex gap={4} align="flex-start">
                <Box w="180px" flexShrink={0} position="sticky" top="90px">
                  <ImageControl label="Image" value={programmes.image ?? ""} onChange={(url) => updateProgrammesField("image", url)} />
                </Box>
                <Stack gap={3} flex="1">
                  <Box>
                    <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                      Title
                    </Text>
                    <Input size="xs" value={programmes.title ?? ""} onChange={(e) => updateProgrammesField("title", e.target.value)} bg="white" />
                  </Box>
                  <Box>
                    <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                      Description
                    </Text>
                    <Textarea
                      size="xs"
                      value={programmes.description ?? ""}
                      onChange={(e) => updateProgrammesField("description", e.target.value)}
                      rows={3}
                      bg="white"
                    />
                  </Box>
                </Stack>
              </Flex>
            )}

            {activeTab === "collaboration" && (
              <Flex gap={4} align="flex-start">
                <Box w="180px" flexShrink={0} position="sticky" top="90px">
                  <ImageControl label="Image" value={collab.image ?? ""} onChange={(url) => updateCollabField("image", url)} />
                </Box>
                <Stack gap={3} flex="1">
                  <Box>
                    <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                      Title
                    </Text>
                    <Input size="xs" value={collab.title ?? ""} onChange={(e) => updateCollabField("title", e.target.value)} bg="white" />
                  </Box>

                  <Stack gap={3} mt={2}>
                    {details.map((d, i) => (
                      <SubtleCard key={i} mb={0}>
                        <CardHeader justify="space-between">
                          <Input
                            size="xs"
                            value={d.title ?? ""}
                            onChange={(e) => updateDetailField(i, "title", e.target.value)}
                            bg="white"
                            fontWeight={700}
                            flex="1"
                            maxW="360px"
                          />
                          <IconBtn aria-label="Delete collaboration" tone="danger" onClick={() => removeDetail(i)} />
                        </CardHeader>
                        <Box p={4} pt={2}>
                          <StringListEditor
                            items={d.descriptions ?? []}
                            onChange={(v) => updateDetailField(i, "descriptions", v)}
                            addLabel="Add paragraph"
                            multiline
                          />
                        </Box>
                      </SubtleCard>
                    ))}
                    <Box>
                      <AddButton dashed size="sm" onClick={addDetail} borderRadius="full" px={5}>
                        Add Collaboration
                      </AddButton>
                    </Box>
                  </Stack>
                </Stack>
              </Flex>
            )}

            {activeTab === "courses" && (
              <Stack gap={6}>
                <Box maxW="500px">
                  <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                    Section Title
                  </Text>
                  <Input size="xs" value={courses.title ?? ""} onChange={(e) => updateCoursesField("title", e.target.value)} bg="white" />
                </Box>
                
                <Flex wrap="wrap" gap={4}>
                  {tabsSection.map((tab, i) => (
                    <Box key={i} w="calc(50% - 8px)" bg="white" p={4} borderRadius="xl" border="1px solid" borderColor="gray.200" transition="all 0.2s" _hover={{ borderColor: "brand.orange", boxShadow: "sm" }}>
                      <Flex align="center" gap={2} mb={3}>
                        <Input
                          size="xs"
                          value={tab.TabName ?? ""}
                          onChange={(e) => updateCourseTabField(i, "TabName", e.target.value)}
                          bg="gray.50"
                          fontWeight={700}
                          flex="1"
                          placeholder="e.g. CA"
                        />
                        <IconBtn aria-label="Delete course" tone="danger" onClick={() => removeCourseTab(i)} />
                      </Flex>
                      <Box>
                        <StringListEditor
                          items={tab.points ?? []}
                          onChange={(v) => updateCourseTabField(i, "points", v)}
                          addLabel="Add bullet point"
                          multiline
                        />
                      </Box>
                    </Box>
                  ))}
                  <Box w="100%" mt={2}>
                    <AddButton dashed size="sm" onClick={addCourseTab} borderRadius="full" px={5}>
                      Add Course Tab
                    </AddButton>
                  </Box>
                </Flex>
              </Stack>
            )}

            {activeTab === "language" && (
              <Stack gap={6}>
                <Box maxW="500px">
                  <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                    Title
                  </Text>
                  <Input size="xs" value={lang.title ?? ""} onChange={(e) => updateLangField("title", e.target.value)} bg="white" />
                </Box>
                
                <Box bg="white" p={5} borderRadius="xl" border="1px solid" borderColor="gray.200" boxShadow="sm">
                  <Text fontSize="11px" fontWeight={700} color="brand.navy" mb={3} textTransform="uppercase">
                    About Paragraphs
                  </Text>
                  <StringListEditor items={aboutDescription} onChange={(v) => updateLangField("AboutDescription", v)} addLabel="Add paragraph" multiline />
                </Box>

                <Box>
                  <Flex align="center" gap={3} mb={3}>
                    <Text fontSize="11px" fontWeight={700} color="brand.navy" textTransform="uppercase">
                      Vision & Mission Title:
                    </Text>
                    <Input maxW="300px" value={visionMission.title ?? ""} onChange={(e) => updateVmField("title", e.target.value)} bg="white" size="xs" placeholder="Vision & Mission" />
                  </Flex>
                  <Flex wrap="wrap" gap={4}>
                    {vmSections.map((s, i) => (
                      <Box key={i} w="calc(50% - 8px)" bg="white" p={4} borderRadius="xl" border="1px solid" borderColor="gray.200" transition="all 0.2s" _hover={{ borderColor: "brand.orange", boxShadow: "sm" }}>
                        <Flex align="center" gap={2} mb={3}>
                          <Input
                            size="xs"
                            value={s.title ?? ""}
                            onChange={(e) => updateVmSection(i, "title", e.target.value)}
                            placeholder="e.g. Our Vision"
                            bg="gray.50"
                            fontWeight={700}
                            flex="1"
                          />
                          <IconBtn aria-label="Remove block" tone="danger" onClick={() => removeVmSection(i)} />
                        </Flex>
                        <Stack gap={2}>
                          <Textarea
                            value={s.description ?? ""}
                            onChange={(e) => updateVmSection(i, "description", e.target.value)}
                            placeholder="Description"
                            rows={2}
                            size="xs"
                            bg="white"
                          />
                          <StringListEditor items={s.points ?? []} onChange={(v) => updateVmSection(i, "points", v)} addLabel="Add point" />
                        </Stack>
                      </Box>
                    ))}
                    <Box w="100%">
                      <AddButton dashed size="sm" onClick={addVmSection} borderRadius="full" px={5}>
                        Add Vision/Mission Block
                      </AddButton>
                    </Box>
                  </Flex>
                </Box>

                <Box>
                  <Text fontSize="11px" fontWeight={700} color="brand.navy" mb={3} textTransform="uppercase">
                    Accordion Sections
                  </Text>
                  <Flex wrap="wrap" gap={4}>
                    {accordionSections.map((a, i) => (
                      <Box key={i} w="calc(50% - 8px)" bg="white" p={4} borderRadius="xl" border="1px solid" borderColor="gray.200" transition="all 0.2s" _hover={{ borderColor: "brand.orange", boxShadow: "sm" }}>
                        <Flex align="center" gap={2} mb={3}>
                          <Input
                            size="xs"
                            value={a.title ?? ""}
                            onChange={(e) => updateAccordionItem(i, "title", e.target.value)}
                            placeholder="e.g. Aim of the Department"
                            bg="gray.50"
                            fontWeight={700}
                            flex="1"
                          />
                          <IconBtn aria-label="Remove section" tone="danger" onClick={() => removeAccordionItem(i)} />
                        </Flex>
                        <Box>
                          <StringListEditor
                            items={a.ListPoints ?? []}
                            onChange={(v) => updateAccordionItem(i, "ListPoints", v)}
                            addLabel="Add bullet point"
                          />
                        </Box>
                      </Box>
                    ))}
                    <Box w="100%">
                      <AddButton dashed size="sm" onClick={addAccordionItem} borderRadius="full" px={5}>
                        Add Accordion Section
                      </AddButton>
                    </Box>
                  </Flex>
                </Box>
              </Stack>
            )}

            {activeTab === "hods" && (
              <Stack gap={6}>
                <Box maxW="500px">
                  <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                    Section Title
                  </Text>
                  <Input size="xs" value={hodsSection.title ?? ""} onChange={(e) => updateHodsField("title", e.target.value)} bg="white" />
                </Box>
                <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={4}>
                  {hods.map((h, i) => (
                    <Box key={i} bg="white" p={4} borderRadius="xl" border="1px solid" borderColor="gray.200" transition="all 0.2s" _hover={{ borderColor: "brand.orange", boxShadow: "sm" }}>
                      <Flex align="center" gap={2} mb={3}>
                        <Input
                          size="xs"
                          value={h.TabName ?? ""}
                          onChange={(e) => updateHodItem(i, "TabName", e.target.value)}
                          bg="gray.50"
                          fontWeight={700}
                          flex="1"
                          placeholder="e.g. Hindi"
                        />
                        <IconBtn aria-label="Delete HOD" tone="danger" onClick={() => removeHod(i)} />
                      </Flex>
                      <Flex gap={4} align="flex-start">
                        <Box w="100px" flexShrink={0}>
                          <ImageControl label="Photo" value={h.image ?? ""} onChange={(url) => updateHodItem(i, "image", url)} />
                        </Box>
                        <Stack gap={2} flex="1">
                          <Input
                            value={h.name ?? ""}
                            onChange={(e) => updateHodItem(i, "name", e.target.value)}
                            placeholder="Name"
                            size="xs"
                            bg="white"
                          />
                          <Input
                            value={h.designation ?? ""}
                            onChange={(e) => updateHodItem(i, "designation", e.target.value)}
                            placeholder="Designation"
                            size="xs"
                            bg="white"
                          />
                          <Textarea
                            value={h.message ?? ""}
                            onChange={(e) => updateHodItem(i, "message", e.target.value)}
                            placeholder="Message"
                            rows={3}
                            size="xs"
                            bg="white"
                          />
                        </Stack>
                      </Flex>
                    </Box>
                  ))}
                </Grid>
                <Box>
                  <AddButton dashed size="sm" onClick={addHod} borderRadius="full" px={5}>
                    Add HOD
                  </AddButton>
                </Box>
              </Stack>
            )}

            {activeTab === "faculty" && (
              <Stack gap={6}>
                <Box maxW="500px">
                  <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                    Section Title
                  </Text>
                  <Input size="xs" value={facPub.title ?? ""} onChange={(e) => updateFacPubField("title", e.target.value)} bg="white" />
                </Box>
                <Box bg="white" p={5} borderRadius="xl" border="1px solid" borderColor="gray.200" boxShadow="sm">
                  <Text fontSize="11px" fontWeight={700} color="brand.navy" mb={3} textTransform="uppercase" letterSpacing="0.05em">
                    Department Faculties
                  </Text>
                  <RecordsTableEditor
                    table={facPub.Department_Faculties ?? {}}
                    onChange={(t) => updateFacPubField("Department_Faculties", t)}
                  />
                </Box>
                <Box bg="white" p={5} borderRadius="xl" border="1px solid" borderColor="gray.200" boxShadow="sm">
                  <Text fontSize="11px" fontWeight={700} color="brand.navy" mb={3} textTransform="uppercase" letterSpacing="0.05em">
                    Books Published
                  </Text>
                  <RecordsTableEditor table={facPub.Books_Published ?? {}} onChange={(t) => updateFacPubField("Books_Published", t)} />
                </Box>
              </Stack>
            )}

            {activeTab === "research" && (
              <Stack gap={6}>
                <Box maxW="500px">
                  <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
                    Section Title
                  </Text>
                  <Input size="xs" value={research.title ?? ""} onChange={(e) => updateResearchField("title", e.target.value)} bg="white" />
                </Box>
                <Flex wrap="wrap" gap={4}>
                  {researchSections.map((s, i) => (
                    <Box key={i} w="calc(50% - 8px)" bg="white" p={4} borderRadius="xl" border="1px solid" borderColor="gray.200" transition="all 0.2s" _hover={{ borderColor: "brand.orange", boxShadow: "sm" }}>
                      <Flex align="center" gap={2} mb={3}>
                        <Input
                          size="xs"
                          value={s.TabName ?? ""}
                          onChange={(e) => updateResearchSection(i, "TabName", e.target.value)}
                          bg="gray.50"
                          fontWeight={700}
                          flex="1"
                          placeholder="e.g. Research Papers"
                        />
                        <IconBtn aria-label="Delete section" tone="danger" onClick={() => removeResearchSection(i)} />
                      </Flex>
                      <Box>
                        <StringListEditor
                          items={s.ListPoints ?? []}
                          onChange={(v) => updateResearchSection(i, "ListPoints", v)}
                          addLabel="Add entry"
                          multiline
                        />
                      </Box>
                    </Box>
                  ))}
                  <Box w="100%">
                    <AddButton dashed size="sm" onClick={addResearchSection} borderRadius="full" px={5}>
                      Add Section
                    </AddButton>
                  </Box>
                </Flex>
              </Stack>
            )}
          </Panel>

          <SaveBar
            saving={saving}
            onSave={handleSave}
            label={saving ? "Saving..." : "Save"}
            summary="Changes apply to the public Departments page once saved."
          />
        </EditorLayout>
      )}
    </Stack>
  );
}
