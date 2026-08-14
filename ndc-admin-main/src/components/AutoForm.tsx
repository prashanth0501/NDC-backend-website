import { Box, Flex, Input, Switch, Text, Textarea } from "@chakra-ui/react";
import { MdInbox as EmptyIcon } from "react-icons/md";
import { ImageControl } from "./ImageControl";
import { ImageListControl } from "./ImageListControl";
import { FileControl } from "./FileControl";
import { YoutubeControl } from "./YoutubeControl";
import { MapLocationControl } from "./MapLocationControl";
import { AddButton, EmptyState, IconBtn, SubtleCard, CardHeader } from "./editorKit";
import { HIDDEN_KEYS, emptyLike, humanize, isImageField, isPdfField, isVideoField, itemLabel, isYoutubeField, isMapLocationField } from "./fieldHeuristics";

type Json = any;

export function AutoForm({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  if (Array.isArray(value)) {
    return (
      <Box bg="white" borderRadius="xl" boxShadow="sm" p={5} borderWidth="1px" borderColor="gray.200">
        <ArrayField fieldKey="root" label="Items" value={value} level={0} onChange={onChange} />
      </Box>
    );
  }
  return (
    <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden" borderWidth="1px" borderColor="gray.200">
      <ObjectFields value={value ?? {}} onChange={onChange} level={0} />
    </Box>
  );
}

function ObjectFields({ value, onChange, level = 0 }: { value: Record<string, Json>; onChange: (v: any) => void; level?: number }) {
  const keys = Object.keys(value ?? {}).filter((k) => !HIDDEN_KEYS.has(k));
  if (keys.length === 0) {
    return <EmptyState icon={EmptyIcon} title="No fields yet" hint='Use "Advanced: raw JSON" below to seed the initial shape.' />;
  }

  const imageKeys = keys.filter(k => isImageField(k, value[k]));

  // Only use the side-by-side layout for the root level (level === 0). 
  // Nested levels (like array items in a grid) don't have enough width for this layout.
  if (level === 0 && imageKeys.length > 0) {
    const imgKey = imageKeys[0];
    const remainingKeys = keys.filter(k => k !== imgKey);

    return (
      <Flex p={5} bg="white" gap={4} direction={{ base: "column", md: "row" }} align="flex-start">
        <Box flex="0 0 240px" w={{ base: "full", md: "240px" }}>
          <FieldRow
            fieldKey={imgKey}
            label={humanize(imgKey)}
            value={value[imgKey]}
            level={level}
            onChange={(next: Json) => onChange({ ...value, [imgKey]: next })}
          />
        </Box>
        {remainingKeys.length > 0 && (
          <Flex flex="1" direction="column" gap={3} w="full" minW={0}>
            {remainingKeys.map((key) => (
              <Box key={key}>
                <FieldRow
                  fieldKey={key}
                  label={humanize(key)}
                  value={value[key]}
                  level={level}
                  onChange={(next: Json) => onChange({ ...value, [key]: next })}
                />
              </Box>
            ))}
          </Flex>
        )}
      </Flex>
    );
  }

  return (
    <Box>
      {keys.map((key, index) => (
        <Box 
          key={key}
          borderBottom={index < keys.length - 1 ? "1px solid" : "none"} 
          borderColor="gray.100"
          p={level === 0 ? 5 : 2}
          bg={level === 0 ? "white" : "transparent"}
        >
          <FieldRow
            fieldKey={key}
            label={humanize(key)}
            value={value[key]}
            level={level}
            onChange={(next: Json) => onChange({ ...value, [key]: next })}
          />
        </Box>
      ))}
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
    return (
      <SubtleCard mb={2}>
        <CardHeader>
          <Text fontWeight={700} color="brand.navy">
            {label}
          </Text>
        </CardHeader>
        <Box p={3}>
          <ObjectFields value={value} onChange={onChange} level={level + 1} />
        </Box>
      </SubtleCard>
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
        <Text fontSize="11px" fontWeight={700} color="gray.500" mb={1} textTransform="uppercase" letterSpacing="0.05em">
          {label}
        </Text>
        <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} size="xs" bg="white" borderColor="gray.300" _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
      </Box>
    );
  }

  const str = value == null ? "" : String(value);
  const multiline = str.length > 90 || str.includes("\n");
  return (
    <Box>
      <Text fontSize="11px" fontWeight={700} color="gray.500" mb={1} textTransform="uppercase" letterSpacing="0.05em">
        {label}
      </Text>
      {multiline ? (
        <Textarea value={str} onChange={(e) => onChange(e.target.value)} size="xs" rows={4} bg="white" borderColor="gray.300" _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
      ) : (
        <Input value={str} onChange={(e) => onChange(e.target.value)} size="xs" bg="white" borderColor="gray.300" _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
      )}
    </Box>
  );
}

function ArrayField({ fieldKey, label, value, level, onChange }: { fieldKey: string; label: string; value: Json[]; level: number; onChange: (v: Json[]) => void }) {
  const isObjectArray = value.length > 0 && value.every((v) => v !== null && typeof v === "object" && !Array.isArray(v));

  const IMAGE_KEY_RE = /image|banner|logo|photo|cover|avatar|picture/i;
  const IMAGE_VALUE_RE = /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i;
  const isImageArray = !isObjectArray && (IMAGE_KEY_RE.test(fieldKey) || (value.length > 0 && typeof value[0] === "string" && IMAGE_VALUE_RE.test(value[0])));

  if (isImageArray) {
    return (
      <Box>
        <Flex justify="space-between" align="center" mb={4}>
          <Text fontWeight={700} color="brand.navy" fontSize="sm" textTransform="uppercase" letterSpacing="wide">
            {label}
          </Text>
        </Flex>
        <ImageListControl items={value} onChange={onChange} addLabel={`Add ${singularish(label)}`} />
      </Box>
    );
  }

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

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={4}>
        <Text fontWeight={700} color="brand.navy" fontSize="sm" textTransform="uppercase" letterSpacing="wide">
          {label}
        </Text>
        <AddButton dashed size="xs" onClick={addItem}>
          Add {singularish(label)}
        </AddButton>
      </Flex>
      
      {value.length > 0 ? (
        <Box 
          display={isObjectArray ? "grid" : "flex"} 
          gridTemplateColumns={isObjectArray ? "repeat(auto-fit, minmax(320px, 1fr))" : undefined}
          flexWrap={isObjectArray ? undefined : "wrap"}
          gap={3}
          w="full"
        >
          {value.map((item, i) =>
            isObjectArray ? (
              <SubtleCard key={i} mb={2}>
                <CardHeader justify="space-between">
                  <Text fontWeight={700} color="brand.navy">
                    {itemLabel(item, i)}
                  </Text>
                  <IconBtn aria-label="Remove item" tone="danger" onClick={() => removeItem(i)} />
                </CardHeader>
                <Box p={3}>
                  <ObjectFields value={item} onChange={(next) => updateItem(i, next)} level={level + 1} />
                </Box>
              </SubtleCard>
            ) : (
              <Flex key={i} w="full" align="center" gap={3} position="relative" role="group">
                <Box flex="1">
                  {isYoutubeField(fieldKey, item) ? (
                    <YoutubeControl value={item ?? ""} onChange={(v) => updateItem(i, v)} />
                  ) : isMapLocationField(fieldKey, item) ? (
                    <MapLocationControl value={item ?? ""} onChange={(v) => updateItem(i, v)} />
                  ) : (
                    <Input value={item ?? ""} onChange={(e) => updateItem(i, e.target.value)} size="sm" bg="white" w="full" borderColor="gray.300" _focus={{ borderColor: "brand.orange", boxShadow: "none" }} />
                  )}
                </Box>
                <Box opacity={{ base: 1, md: 0.5 }} transition="opacity 0.2s" _groupHover={{ opacity: 1 }}>
                  <IconBtn aria-label="Remove item" tone="danger" onClick={() => removeItem(i)} />
                </Box>
              </Flex>
            )
          )}
        </Box>
      ) : (
        <Box p={4} borderWidth="1px" borderColor="gray.200" borderStyle="dashed" borderRadius="md" textAlign="center">
          <Text fontSize="sm" color="gray.500">No items yet.</Text>
        </Box>
      )}
    </Box>
  );
}

function singularish(label: string): string {
  return label.toLowerCase().endsWith("s") ? label.slice(0, -1) : "item";
}
