import { Box, Flex, Input, Switch, Text, Textarea, IconButton, Button } from "@chakra-ui/react";
import { MdFolder as SectionIcon, MdInbox as EmptyIcon, MdMoreVert, MdVisibility, MdKeyboardArrowUp, MdKeyboardArrowDown, MdPeople, MdDescription, MdTableChart, MdPhone, MdEmail, MdPerson, MdAdd } from "react-icons/md";
import { useState } from "react";
import { ImageControl } from "./ImageControl";
import { FileControl } from "./FileControl";
import { YoutubeControl } from "./YoutubeControl";
import { MapLocationControl } from "./MapLocationControl";
import { AddButton, EmptyState, IconChip, IconBtn, PublishedBadge, LightOrangeAddButton, ArrayEmptyState } from "./editorKit";
import { HIDDEN_KEYS, emptyLike, humanize, isImageField, isPdfField, isVideoField, itemLabel, isYoutubeField, isMapLocationField } from "./fieldHeuristics";

type Json = any;

function getSectionIcon(key: string) {
  if (key === "forumCoordinators") return MdPeople;
  if (key === "descriptions") return MdDescription;
  if (key === "tableSection") return MdTableChart;
  return SectionIcon;
}

export function AutoForm({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  return (
    <Box>
      <ObjectFields value={value ?? {}} onChange={onChange} level={0} />
    </Box>
  );
}

function ObjectFields({ value, onChange, level = 0 }: { value: Record<string, Json>; onChange: (v: any) => void; level?: number }) {
  const keys = Object.keys(value ?? {}).filter((k) => !HIDDEN_KEYS.has(k));
  if (keys.length === 0) {
    return <EmptyState icon={EmptyIcon} title="No fields yet" hint='Use "Advanced: raw JSON" below to seed the initial shape.' />;
  }
  return (
    <Box>
      {keys.map((key, index) => {
        // At level 0, objects are rendered as isolated cards with gap
        const isObjectAtLevel0 = level === 0 && value[key] !== null && typeof value[key] === "object" && !Array.isArray(value[key]);
        if (isObjectAtLevel0) {
          return (
            <Box key={key} mb={6}>
              <FieldRow
                fieldKey={key}
                label={humanize(key)}
                value={value[key]}
                level={level}
                onChange={(next: Json) => onChange({ ...value, [key]: next })}
              />
            </Box>
          );
        }
        return (
          <Box 
            key={key}
            borderBottom={index < keys.length - 1 ? "1px solid" : "none"} 
            borderColor="gray.100"
            p={level === 0 ? 5 : 4}
            bg={level === 0 ? "white" : "gray.50"}
            borderRadius={level === 0 ? "xl" : "none"}
            boxShadow={level === 0 ? "sm" : "none"}
            borderWidth={level === 0 ? "1px" : "0"}
            mb={level === 0 ? 6 : 0}
          >
            <FieldRow
              fieldKey={key}
              label={humanize(key)}
              value={value[key]}
              level={level}
              onChange={(next: Json) => onChange({ ...value, [key]: next })}
            />
          </Box>
        );
      })}
    </Box>
  );
}

function FieldRow({
  fieldKey,
  label,
  value,
  level,
  onChange,
}: {
  fieldKey: string;
  label: string;
  value: Json;
  level: number;
  onChange: (v: Json) => void;
}) {
  if (isImageField(fieldKey, value)) {
    return <ImageControl label={label} value={value || ""} onChange={onChange} />;
  }

  if (isPdfField(fieldKey, value) || isVideoField(fieldKey, value)) {
    return <FileControl label={label} value={value || ""} onChange={onChange} />;
  }
  
  if (isYoutubeField(fieldKey, value)) {
    return <YoutubeControl label={label} value={value || ""} onChange={onChange} />;
  }
  
  if (isMapLocationField(fieldKey, value)) {
    return <MapLocationControl label={label} value={value || ""} onChange={onChange} />;
  }

  if (Array.isArray(value)) {
    return <ArrayField fieldKey={fieldKey} label={label} value={value} level={level} onChange={onChange} />;
  }

  if (value !== null && typeof value === "object") {
    const ObjectIcon = getSectionIcon(fieldKey);
    if (level === 0) {
      // Level 0 objects render as full bespoke cards matching mockup
      return (
        <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden" borderWidth="1px" borderColor="gray.200" borderLeft="4px solid" borderLeftColor="brand.orange">
          <Flex align="center" justify="space-between" px={5} py={4} borderBottom="1px solid" borderColor="gray.100">
            <Flex align="center" gap={3}>
              <IconChip icon={ObjectIcon} size={16} box={32} onDark={false} />
              <Text fontWeight={800} color="brand.navy" fontSize="sm" textTransform="uppercase" letterSpacing="wider">
                {label}
              </Text>
            </Flex>
            <Flex align="center" gap={3}>
              <PublishedBadge />
              <IconButton aria-label="Menu" size="sm" variant="ghost" color="gray.400" _hover={{ color: "brand.navy", bg: "gray.50" }} borderRadius="full">
                <MdMoreVert size={20} />
              </IconButton>
            </Flex>
          </Flex>
          <Box>
            <ObjectFields value={value} onChange={onChange} level={level + 1} />
          </Box>
        </Box>
      );
    }
    return (
      <Box borderLeft="3px solid" borderColor="brand.orange" pl={4} ml={1}>
        <Flex align="center" gap={3} mb={4}>
          <IconChip icon={ObjectIcon} size={16} box={32} onDark={false} />
          <Text fontWeight={700} color="brand.navy" fontSize="sm" textTransform="uppercase" letterSpacing="wide">
            {label}
          </Text>
        </Flex>
        <Box borderRadius="md" overflow="hidden" borderWidth="1px" borderColor="gray.200">
          <ObjectFields value={value} onChange={onChange} level={level + 1} />
        </Box>
      </Box>
    );
  }

  if (typeof value === "boolean") {
    return (
      <Flex align="center" justify="space-between" maxW="400px">
        <Text fontSize="sm" fontWeight={600} color="gray.700">
          {label}
        </Text>
        <Switch.Root checked={value} onCheckedChange={(e) => onChange(e.checked)} colorPalette="orange">
          <Switch.HiddenInput />
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
        </Switch.Root>
      </Flex>
    );
  }

  if (typeof value === "number") {
    return (
      <Box maxW="400px">
        <Text fontSize="xs" fontWeight={600} color="gray.500" mb={1} textTransform="uppercase" letterSpacing="wide">
          {label}
        </Text>
        <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} bg="white" borderColor="gray.300" _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
      </Box>
    );
  }

  const str = value == null ? "" : String(value);
  const multiline = str.length > 90 || str.includes("\n") || fieldKey.toLowerCase().includes("description") || fieldKey.toLowerCase().includes("quote");
  const isBlockquote = fieldKey.toLowerCase().includes("description") || fieldKey.toLowerCase().includes("quote");

  return (
    <Box>
      <Text fontSize="11px" fontWeight={800} color="gray.600" mb={1} textTransform="uppercase" letterSpacing="wider">
        {label}
      </Text>
      {multiline ? (
        <Box position="relative">
          {isBlockquote && (
            <Text position="absolute" top={2} left={3} fontSize="3xl" fontWeight="900" color="brand.orange" lineHeight={1} pointerEvents="none">“</Text>
          )}
          <Textarea 
            value={str} 
            onChange={(e) => onChange(e.target.value)} 
            rows={4} 
            bg="white" 
            borderColor="gray.300" 
            pl={isBlockquote ? 10 : 3}
            pr={isBlockquote ? 10 : 3}
            _focus={{ borderColor: "brand.orange", boxShadow: "none" }} 
          />
          {isBlockquote && (
            <Text position="absolute" bottom={1} right={3} fontSize="3xl" fontWeight="900" color="brand.orange" lineHeight={1} pointerEvents="none">”</Text>
          )}
        </Box>
      ) : (
        <Input value={str} onChange={(e) => onChange(e.target.value)} bg="white" borderColor="gray.300" _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
      )}
    </Box>
  );
}

function ArrayField({ fieldKey, label, value, level, onChange }: { fieldKey: string; label: string; value: Json[]; level: number; onChange: (v: Json[]) => void }) {
  const isObjectArray = value.length > 0 && value.every((v) => v !== null && typeof v === "object" && !Array.isArray(v));

  function addItem() {
    const sample = value.length > 0 ? value[value.length - 1] : "";
    onChange([...value, emptyLike(sample)]);
  }
  function removeItem(i: number) {
    onChange(value.filter((_, idx) => idx !== i));
  }
  function updateItem(i: number, next: Json) {
    const copy = value.slice();
    copy[i] = next;
    onChange(copy);
  }

  const emptyStateType = fieldKey === "points" ? "points" : fieldKey === "accordionSection" ? "accordion" : fieldKey === "descriptions" ? "descriptions" : "default";
  const ArrayIcon = getSectionIcon(fieldKey);
  const isTableSection = fieldKey === "tableSection";
  const isDescriptions = fieldKey === "descriptions";

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={4}>
        <Flex align="center" gap={3}>
          {(isTableSection || isDescriptions) && <IconChip icon={ArrayIcon} size={16} box={32} onDark={false} />}
          <Text fontWeight={800} color="brand.navy" fontSize="sm" textTransform="uppercase" letterSpacing="wider">
            {label}
          </Text>
        </Flex>
        {isTableSection ? (
          <Button size="sm" bg="brand.orange" color="white" _hover={{ bg: "#e8741a" }} onClick={addItem} borderRadius="lg" px={4} fontWeight={800}>
            <MdAdd size={16} style={{ marginRight: '4px' }} />
            Add {singularish(label)}
          </Button>
        ) : (
          <LightOrangeAddButton onClick={addItem}>
            Add {singularish(label)}
          </LightOrangeAddButton>
        )}
      </Flex>
      
      {value.length > 0 ? (
        <Box>
          {value.map((item, i) =>
            isObjectArray ? (
              <ObjectArrayItem 
                key={i} 
                item={item} 
                index={i}
                isLast={i === value.length - 1} 
                fieldKey={fieldKey}
                level={level}
                onRemove={() => removeItem(i)} 
                onChange={(next) => updateItem(i, next)} 
              />
            ) : (
              <Flex key={i} align="center" p={3} mb={3} gap={3} borderWidth={isImageField(fieldKey) || isPdfField(fieldKey) ? "0px" : "1px"} borderColor="gray.200" borderRadius="xl" bg={isImageField(fieldKey) || isPdfField(fieldKey) ? "transparent" : "white"} boxShadow={isImageField(fieldKey) || isPdfField(fieldKey) ? "none" : "sm"}>
                <Box flex="1">
                  {isYoutubeField(fieldKey, item) ? (
                    <YoutubeControl value={item ?? ""} onChange={(v) => updateItem(i, v)} />
                  ) : isMapLocationField(fieldKey, item) ? (
                    <MapLocationControl value={item ?? ""} onChange={(v) => updateItem(i, v)} />
                  ) : isImageField(fieldKey) ? (
                    <ImageControl value={item ?? ""} onChange={(v) => updateItem(i, v)} />
                  ) : isPdfField(fieldKey) ? (
                    <FileControl value={item ?? ""} onChange={(v) => updateItem(i, v)} />
                  ) : (
                    <Input value={item ?? ""} onChange={(e) => updateItem(i, e.target.value)} bg="transparent" border="none" w="full" _focus={{ boxShadow: "none" }} px={2} />
                  )}
                </Box>
                <IconBtn aria-label="Remove item" tone="danger" size="xs" onClick={() => removeItem(i)} bg="white" border="1px solid" borderColor="red.100" _hover={{ bg: "red.50" }} />
              </Flex>
            )
          )}
        </Box>
      ) : (
        <ArrayEmptyState type={emptyStateType} label={label} onAdd={addItem} />
      )}
    </Box>
  );
}

function ObjectArrayItem({ item, index, isLast, fieldKey, level, onRemove, onChange }: { item: any, index: number, isLast: boolean, fieldKey: string, level: number, onRemove: () => void, onChange: (next: any) => void }) {
  const [isOpen, setIsOpen] = useState(true);
  const isTableSection = fieldKey === "tableSection";
  
  // Alternating colors for tableSection: Navy then Orange
  const isOrangeHeader = isTableSection && index % 2 !== 0;
  const headerBg = isOrangeHeader ? "brand.orange" : "brand.navy";
  const headerIconColor = isOrangeHeader ? "#f6872a" : "#0e2455";
  
  return (
    <Box borderBottom={isLast ? "none" : "1px solid"} borderColor="gray.200" bg="white" borderRadius="xl" overflow="hidden" mb={3} borderWidth="1px" boxShadow="sm">
      <Flex align="center" justify="space-between" bg={headerBg} px={5} py={3} cursor="pointer" onClick={() => setIsOpen(!isOpen)}>
        <Flex align="center" gap={3}>
          {isTableSection ? (
            <Flex w="28px" h="28px" borderRadius="lg" bg="white" align="center" justify="center">
              <MdPerson size={18} color={headerIconColor} />
            </Flex>
          ) : (
            <MdVisibility size={18} color="#f6872a" />
          )}
          <Text fontWeight={700} fontSize="md" color="white">
            {itemLabel(item, index) || "Item"}
          </Text>
        </Flex>
        <Flex align="center" gap={2} onClick={(e) => e.stopPropagation()}>
          {isTableSection ? (
            <Flex as="button" type="button" onClick={onRemove} w="28px" h="28px" borderRadius="lg" bg="white" align="center" justify="center" _hover={{ bg: "red.50" }} transition="all 0.2s">
              <IconBtn aria-label="Remove item" tone="danger" size="xs" onClick={onRemove} bg="transparent" border="none" _hover={{ bg: "transparent" }} />
            </Flex>
          ) : (
            <IconBtn aria-label="Remove item" tone="danger" size="xs" onClick={onRemove} bg="transparent" color="red.400" border="1px solid" borderColor="red.900" _hover={{ bg: "red.900", color: "red.200" }} />
          )}
          {!isTableSection && (
            <IconButton aria-label="Toggle" size="xs" variant="ghost" color="whiteAlpha.700" _hover={{ bg: "whiteAlpha.200", color: "white" }} borderRadius="full" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <MdKeyboardArrowUp size={20} /> : <MdKeyboardArrowDown size={20} />}
            </IconButton>
          )}
        </Flex>
      </Flex>
      {isOpen && (
        <Box p={5}>
          {isTableSection ? (
            <TableSectionItemBody item={item} onChange={onChange} />
          ) : (
            <ObjectFields value={item} onChange={onChange} level={level + 1} />
          )}
        </Box>
      )}
    </Box>
  );
}

function TableSectionItemBody({ item, onChange }: { item: any, onChange: (next: any) => void }) {
  function updateField(field: string, val: string) {
    onChange({ ...item, [field]: val });
  }
  
  return (
    <Flex direction={{ base: "column", md: "row" }} gap={8}>
      <Box flex="1">
        <Box mb={4}>
          <Text fontSize="11px" fontWeight={800} color="gray.600" mb={1} textTransform="uppercase" letterSpacing="wider">NAME</Text>
          <Input value={item.name || ""} onChange={(e) => updateField("name", e.target.value)} bg="white" borderColor="gray.300" _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
        </Box>
        <Box mb={4}>
          <Text fontSize="11px" fontWeight={800} color="gray.600" mb={1} textTransform="uppercase" letterSpacing="wider">DESIGNATION</Text>
          <Input value={item.designation || ""} onChange={(e) => updateField("designation", e.target.value)} bg="white" borderColor="gray.300" _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
        </Box>
        <Box>
          <Text fontSize="11px" fontWeight={800} color="gray.600" mb={1} textTransform="uppercase" letterSpacing="wider">ROLE</Text>
          <Input value={item.role || ""} onChange={(e) => updateField("role", e.target.value)} bg="white" borderColor="gray.300" _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
        </Box>
      </Box>
      
      <Box flex="1" borderLeft={{ base: "none", md: "1px solid" }} borderColor="gray.200" pl={{ base: 0, md: 8 }}>
        <Flex align="center" gap={4} mb={6}>
          <Flex flex="0 0 auto" w="36px" h="36px" borderRadius="full" bg="brand.navy" align="center" justify="center" color="white">
            <MdPhone size={18} />
          </Flex>
          <Box flex="1">
            <Text fontSize="11px" fontWeight={800} color="gray.600" mb={1} textTransform="uppercase" letterSpacing="wider">MOBILE</Text>
            <Input value={item.mobile || ""} onChange={(e) => updateField("mobile", e.target.value)} bg="transparent" border="none" borderBottom="1px solid" borderColor="gray.300" borderRadius={0} px={0} _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
          </Box>
        </Flex>
        <Flex align="center" gap={4}>
          <Flex flex="0 0 auto" w="36px" h="36px" borderRadius="full" bg="brand.navy" align="center" justify="center" color="white">
            <MdEmail size={18} />
          </Flex>
          <Box flex="1">
            <Text fontSize="11px" fontWeight={800} color="gray.600" mb={1} textTransform="uppercase" letterSpacing="wider">EMAIL</Text>
            <Input value={item.email || ""} onChange={(e) => updateField("email", e.target.value)} bg="transparent" border="none" borderBottom="1px solid" borderColor="gray.300" borderRadius={0} px={0} _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
          </Box>
        </Flex>
      </Box>
    </Flex>
  );
}

function singularish(label: string): string {
  return label.toLowerCase().endsWith("s") ? label.slice(0, -1) : "item";
}
