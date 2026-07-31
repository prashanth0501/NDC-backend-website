import { useState } from "react";
import { Box, Button, Textarea, Text } from "@chakra-ui/react";
import { MdCode } from "react-icons/md";
import { AutoForm } from "./AutoForm";

export function StructuredEditorBody({ data, onChange }: { data: any; onChange: (v: any) => void }) {
  const [showRaw, setShowRaw] = useState(false);
  const [rawText, setRawText] = useState("");
  const [rawError, setRawError] = useState("");

  const handleToggle = () => {
    if (!showRaw) {
      setRawText(JSON.stringify(data, null, 2));
      setRawError("");
    }
    setShowRaw(!showRaw);
  };

  const handleRawChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setRawText(val);
    try {
      const parsed = JSON.parse(val);
      setRawError("");
      onChange(parsed);
    } catch (err: any) {
      setRawError(err.message);
    }
  };

  return (
    <Box>
      <AutoForm value={data} onChange={onChange} />
      <Box mt={8} borderTopWidth="1px" borderColor="gray.100" pt={4}>
        <Button size="sm" variant="ghost" onClick={handleToggle} color="gray.500" _hover={{ color: "brand.navy" }}>
          <MdCode size={16} style={{ marginRight: "8px" }} />
          Advanced: Raw JSON
        </Button>
        {showRaw && (
          <Box mt={4}>
            <Text fontSize="sm" color="gray.500" mb={2}>
              Use this to manually seed the initial data shape if the form is empty, or to perform bulk edits.
            </Text>
            <Textarea
              value={rawText}
              onChange={handleRawChange}
              fontFamily="monospace"
              fontSize="sm"
              rows={10}
              borderColor={rawError ? "red.400" : "gray.200"}
              _focus={{ borderColor: rawError ? "red.400" : "brand.navy", boxShadow: "none" }}
            />
            {rawError && (
              <Text color="red.500" fontSize="xs" mt={1} fontWeight="medium">
                Invalid JSON: {rawError}
              </Text>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
