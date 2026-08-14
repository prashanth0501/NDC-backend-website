import { useRef, useState } from "react";
import { Box, Button, Flex, Grid, Image, Spinner, Text } from "@chakra-ui/react";
import { MdUploadFile as UploadIcon, MdDelete as DeleteIcon, MdImage as ImageIcon } from "react-icons/md";
import { uploadImage } from "../services/data.service";
import { AddButton } from "./editorKit";

// One image tile in an ImageListControl — preview (view) + Upload/Change
// (edit) + Remove. Mirrors ImageControl's visual language so image arrays
// (e.g. Career Advancement Center's Placement Partners Images, Training
// Placement's images) get the same upload experience as single-image fields.
function ImageTile({
  value,
  onChange,
  onRemove,
}: {
  value: string;
  onChange: (url: string) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImage(file);
      onChange(res.data.url);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Box borderWidth="1px" borderColor="gray.200" borderRadius="sm" p={1.5} bg="white">
      <Flex
        w="100%"
        aspectRatio="16/9"
        borderRadius="sm"
        overflow="hidden"
        bg="gray.50"
        align="center"
        justify="center"
        mb={1.5}
      >
        {value ? (
          <Image src={value} alt="" w="100%" h="100%" objectFit="contain" />
        ) : (
          <Flex direction="column" align="center" gap={0.5} color="gray.400">
            <ImageIcon size={24} />
            <Text fontSize="xs">No image</Text>
          </Flex>
        )}
      </Flex>
      <Flex gap={1.5} wrap="nowrap" align="center">
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
        <Button
          size="xs"
          variant="outline"
          borderColor="brand.navy"
          color="brand.navy"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          _hover={{ bg: "gray.50" }}
          h="22px"
          px={1.5}
          fontSize="10px"
          flex="1"
        >
          {uploading ? <Spinner size="xs" /> : <UploadIcon size={12} />}
          {uploading ? "Uploading" : value ? "Change" : "Upload"}
        </Button>
        <Button size="xs" variant="outline" colorPalette="red" onClick={onRemove} h="22px" px={1.5} fontSize="10px">
          <DeleteIcon size={12} />
          Remove
        </Button>
      </Flex>
    </Box>
  );
}

// Editable list of image URLs (e.g. Placement Partners Images). Each row is a
// tile with preview / upload / change / remove, and an Add button appends a
// new empty tile.
export function ImageListControl({
  items,
  onChange,
  label,
  addLabel = "Add Image",
}: {
  items: string[];
  onChange: (items: string[]) => void;
  label?: string;
  addLabel?: string;
}) {
  function addItem() {
    onChange([...items, ""]);
  }
  function removeItem(i: number) {
    onChange(items.filter((_, idx) => idx !== i));
  }
  function updateItem(i: number, url: string) {
    const next = items.slice();
    next[i] = url;
    onChange(next);
  }

  return (
    <Box>
      {label && (
        <Text fontSize="11px" fontWeight={600} color="gray.500" mb={1}>
          {label}
        </Text>
      )}
      <Grid templateColumns={{ base: "repeat(2, 1fr)", md: "repeat(5, 1fr)" }} gap={2} maxW={{ base: "100%", md: "680px" }}>
        {items.map((url, i) => (
          <ImageTile key={i} value={url ?? ""} onChange={(u) => updateItem(i, u)} onRemove={() => removeItem(i)} />
        ))}
      </Grid>
      <AddButton dashed size="sm" mt={3} onClick={addItem}>
        {addLabel}
      </AddButton>
    </Box>
  );
}
