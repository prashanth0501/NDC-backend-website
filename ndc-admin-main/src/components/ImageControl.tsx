import { useRef, useState } from "react";
import { Box, Button, Flex, Image, Spinner, Text } from "@chakra-ui/react";
import { MdUploadFile as UploadIcon, MdDelete as DeleteIcon, MdImage as ImageIcon } from "react-icons/md";
import { uploadImage } from "../services/data.service";

export function ImageControl({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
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
    <Box borderWidth="1px" borderColor="gray.200" borderRadius="xl" p={3} bg="white">
      {label && (
        <Text fontSize="xs" fontWeight={800} color="brand.navy" mb={3} textTransform="uppercase" letterSpacing="wider">
          {label}
        </Text>
      )}
      <Flex align="center" gap={5}>
        <Flex
          w="120px"
          h="120px"
          flex="0 0 120px"
          borderRadius="lg"
          overflow="hidden"
          bg="gray.50"
          border="1px solid"
          borderColor="gray.100"
          align="center"
          justify="center"
          cursor={value ? "pointer" : "default"}
          onClick={() => value && window.open(value, "_blank", "noopener,noreferrer")}
          position="relative"
          _hover={value ? { opacity: 0.9, "& > .overlay": { opacity: 1 } } : undefined}
          transition="all 0.2s"
        >
          {value ? (
            <>
              <Image src={value} alt="" w="100%" h="100%" objectFit="cover" />
              <Flex className="overlay" position="absolute" inset={0} bg="blackAlpha.400" align="center" justify="center" opacity={0} transition="opacity 0.2s">
                <Text color="white" fontSize="xs" fontWeight={700}>View</Text>
              </Flex>
            </>
          ) : (
            <Flex direction="column" align="center" gap={1} color="gray.400">
              <ImageIcon size={28} />
              <Text fontSize="10px" fontWeight={600} textTransform="uppercase">No image</Text>
            </Flex>
          )}
        </Flex>
        
        <Flex direction="column" gap={2}>
          <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
          <Button
            size="sm"
            variant="outline"
            borderColor="gray.300"
            color="brand.navy"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            _hover={{ bg: "gray.50", borderColor: "brand.navy" }}
            fontWeight={700}
            justifyContent="flex-start"
          >
            {uploading ? <Spinner size="xs" mr={2} /> : <UploadIcon size={16} style={{ marginRight: '6px' }} />}
            {uploading ? "Uploading..." : value ? "Change Image" : "Upload Image"}
          </Button>
          
          {value && (
            <Button 
              size="sm" 
              variant="outline" 
              borderColor="red.200" 
              color="red.500" 
              onClick={() => onChange("")}
              _hover={{ bg: "red.50", borderColor: "red.500" }}
              fontWeight={700}
              justifyContent="flex-start"
            >
              <DeleteIcon size={16} style={{ marginRight: '6px' }} />
              Remove Image
            </Button>
          )}
        </Flex>
      </Flex>
    </Box>
  );
}
