import { useState, useRef } from "react";
import { Plus, X, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { imagesApi } from "@/lib/api";

interface ImageCarouselProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  label?: string;
}

export function ImageCarousel({ images, onImagesChange, label }: ImageCarouselProps) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await imagesApi.upload(file);
      onImagesChange([...images, result.url]);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const url = images[index];
    const imageId = url.split("/").pop();
    if (imageId) imagesApi.delete(imageId).catch(() => {});
    onImagesChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-bold text-ink mb-1 font-heading uppercase tracking-wide opacity-80">
          {label}
        </label>
      )}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {images.map((url, i) => (
          // Entire tile is clickable to open lightbox
          <div
            key={i}
            onClick={() => setLightboxUrl(url)}
            className="relative shrink-0 w-24 h-24 rounded-lg overflow-hidden border border-leather/20 group cursor-pointer"
          >
            <img src={url} alt="" className="w-full h-full object-cover" />

            {/* Hover overlay — pointer-events-none so clicks pass through to the container */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center pointer-events-none">
              <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Delete button — pointer-events-auto so it captures its own clicks */}
            <button
              onClick={(e) => handleRemove(e, i)}
              className="absolute top-1 right-1 p-0.5 bg-red-ink text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto z-10"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}

        {/* Upload button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="shrink-0 w-24 h-24 rounded-lg border-2 border-dashed border-leather/30 hover:border-leather/60 flex flex-col items-center justify-center text-leather/50 hover:text-leather transition-colors cursor-pointer"
        >
          {uploading ? (
            <div className="w-5 h-5 border-2 border-leather/30 border-t-leather rounded-full animate-spin" />
          ) : (
            <>
              <Plus className="w-5 h-5" />
              <span className="text-xs font-heading mt-1">Add</span>
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="hidden"
        />
      </div>

      {/* Lightbox */}
      <Dialog open={!!lightboxUrl} onOpenChange={() => setLightboxUrl(null)}>
        <DialogContent className="max-w-5xl w-[95vw] max-h-[92vh] p-0 bg-black border-none shadow-2xl overflow-hidden">
          <DialogTitle className="sr-only">Image preview</DialogTitle>
          {lightboxUrl && (
            <div
              className="flex items-center justify-center w-full h-full min-h-[60vh] cursor-zoom-out"
              onClick={() => setLightboxUrl(null)}
            >
              <img
                src={lightboxUrl}
                alt=""
                className="max-w-full max-h-[90vh] object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
