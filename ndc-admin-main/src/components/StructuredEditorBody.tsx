import { Box } from "@chakra-ui/react";
import { AutoForm } from "./AutoForm";

export function StructuredEditorBody({ data, onChange }: { data: any; onChange: (v: any) => void }) {

  return (
    <Box>
      <AutoForm value={data} onChange={onChange} />

    </Box>
  );
}
