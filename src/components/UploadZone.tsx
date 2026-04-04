import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { compressImage } from "@/lib/compress-image";
import { motion, AnimatePresence } from "framer-motion";

const ACCEPTED_TYPES: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
};
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface UploadZoneProps {
  imagePreview: string | null;
  onImageReady: (preview: string, compressed: string) => void;
  onRemove: () => void;
}

const UploadZone = ({ imagePreview, onImageReady, onRemove }: UploadZoneProps) => {
  const [isCompressing, setIsCompressing] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[], rejectedFiles: any[]) => {
      if (rejectedFiles.length > 0) {
        const err = rejectedFiles[0].errors[0];
        if (err.code === "file-too-large") {
          toast({ title: "File too large", description: "Please upload an image under 10MB.", variant: "destructive" });
        } else if (err.code === "file-invalid-type") {
          toast({ title: "Invalid file type", description: "Only .jpg, .jpeg, and .png files are accepted.", variant: "destructive" });
        }
        return;
      }

      const file = acceptedFiles[0];
      if (!file) return;

      setIsCompressing(true);
      try {
        const preview = URL.createObjectURL(file);
        const compressed = await compressImage(file);
        onImageReady(preview, compressed);
      } catch {
        toast({ title: "Compression failed", description: "Could not process your image. Please try another photo.", variant: "destructive" });
      } finally {
        setIsCompressing(false);
      }
    },
    [onImageReady],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: false,
  });

  return (
    <AnimatePresence mode="wait">
      {imagePreview ? (
        <motion.div
          key="preview"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative mx-auto w-fit"
        >
          <div className="h-64 w-64 overflow-hidden rounded-2xl border-2 border-primary/20 shadow-lg sm:h-72 sm:w-72">
            <img src={imagePreview} alt="Uploaded selfie" className="h-full w-full object-cover" />
          </div>
          <Button
            variant="destructive"
            size="icon"
            className="absolute -right-3 -top-3 h-8 w-8 rounded-full shadow-md"
            onClick={onRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </motion.div>
      ) : (
        <motion.div
          key="dropzone"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            {...getRootProps()}
            className={`group mx-auto flex w-full max-w-md cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 transition-all ${
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-border bg-card hover:border-primary/40 hover:bg-primary/5"
            } ${isCompressing ? "pointer-events-none opacity-60" : ""}`}
          >
          <input {...getInputProps()} />
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
            {isCompressing ? (
              <ImageIcon className="h-7 w-7 animate-pulse-slow" />
            ) : (
              <Upload className="h-7 w-7" />
            )}
          </div>
          <p className="mb-1 text-sm font-semibold text-foreground">
            {isCompressing ? "Compressing..." : isDragActive ? "Drop your photo here" : "Drag & drop your selfie"}
          </p>
          <p className="text-xs text-muted-foreground">
            {isCompressing ? "Optimizing image for upload" : "JPG or PNG, max 10MB"}
          </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UploadZone;
