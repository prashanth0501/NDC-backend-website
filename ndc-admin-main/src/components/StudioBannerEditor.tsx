import { Box, Flex, Input, Stack, Text, Textarea } from "@chakra-ui/react";
import { ImageControl } from "./ImageControl";
import { humanize } from "./fieldHeuristics";

// Shared "About Us Content"-style banner editor used by the studio pages:
// cover image on the left, text fields (eyebrow / title / subtitle) stacked
// on the right. Pass `fields` in display order; "image" is always rendered
// as the cover image control on the left.
export function StudioBannerEditor({
  value,
  onChange,
  fields = ["title", "image"],
}: {
  value: any;
  onChange: (field: string, value: string) => void;
  fields?: string[];
}) {
  const textFields = fields.filter((f) => f !== "image");
  return (
    <Flex gap={3} align="flex-start" direction={{ base: "column", md: "row" }}>
      <Box flex="0 0 180px" w={{ base: "full", md: "180px" }}>
        <ImageControl label="Cover Image" value={value?.image ?? ""} onChange={(url) => onChange("image", url)} />
      </Box>
      <Stack flex="1" gap={2} w="full" minW={0} justify="center">
        {textFields.map((f) => (
          <Box key={f}>
            <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
              {humanize(f)}
            </Text>
            {f.toLowerCase().includes("subtitle") ? (
              <Textarea size="xs" rows={2} value={value?.[f] ?? ""} onChange={(e) => onChange(f, e.target.value)} bg="white" />
            ) : (
              <Input size="xs" value={value?.[f] ?? ""} onChange={(e) => onChange(f, e.target.value)} bg="white" />
            )}
          </Box>
        ))}
      </Stack>
    </Flex>
  );
}
