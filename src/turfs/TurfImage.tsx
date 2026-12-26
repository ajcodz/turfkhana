import { Box, Image, type ImageProps } from "@chakra-ui/react";
import { ImageOff } from "lucide-react";
import { useState } from "react";

type Props = Omit<ImageProps, "src"> & { urls?: string[] };

export function TurfImage({ urls, alt, ...props }: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = urls?.find(url => url?.trim() && !failed.includes(url));

  if (!src) {
    return (
      <Box
        w={props.w}
        h={props.h}
        display="grid"
        placeItems="center"
        bg="green.900"
        color="green.200"
        role="img"
        aria-label={`No photo available for ${alt}`}
      >
        <ImageOff size={32} />
      </Box>
    );
  }

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      onError={() => setFailed(previous => [...previous, src])}
    />
  );
}
