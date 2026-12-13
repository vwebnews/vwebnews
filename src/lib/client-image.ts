export async function compressImageForUpload(file: File): Promise<File> {
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)
  ) {
    throw new Error("Choose a JPEG, PNG, WebP, or AVIF image.");
  }
  if (file.size > 30 * 1024 * 1024) {
    throw new Error("Choose an image smaller than 30 MB to compress.");
  }
  if (typeof createImageBitmap !== "function") return file;

  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1920 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image compression is unavailable in this browser.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82)
    );
    if (!blob) throw new Error("Could not compress this image.");
    if (blob.type !== "image/webp") return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "news-image";
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } finally {
    image.close();
  }
}
