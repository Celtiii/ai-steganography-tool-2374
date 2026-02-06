import React, { useCallback, useState } from "react";
import { Upload, Image, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  selectedImage: File | null;
  onClear: () => void;
  accept?: string;
}

const ImageUploader = ({ 
  onImageSelect, 
  selectedImage, 
  onClear,
  accept = "image/png,image/jpeg,image/jpg,image/webp"
}: ImageUploaderProps) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileSelect = useCallback((file: File) => {
    onImageSelect(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }, [onImageSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleClear = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    onClear();
  };

  if (selectedImage && previewUrl) {
    return (
      <div className="relative rounded-lg overflow-hidden border border-border bg-muted/30">
        <img
          src={previewUrl}
          alt="Selected"
          className="w-full h-64 object-contain bg-black/20"
        />
        <div className="absolute top-2 right-2">
          <Button
            variant="destructive"
            size="icon"
            onClick={handleClear}
            className="h-8 w-8"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="p-3 bg-muted/50 border-t border-border">
          <div className="flex items-center gap-2 text-sm">
            <Image className="w-4 h-4 text-primary" />
            <span className="truncate font-mono">{selectedImage.name}</span>
            <span className="text-muted-foreground ml-auto">
              {(selectedImage.size / 1024).toFixed(1)} KB
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
        ${isDragOver 
          ? "border-primary bg-primary/10 glow-cyan" 
          : "border-border hover:border-primary/50 hover:bg-muted/30"
        }
      `}
    >
      <input
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      
      <div className="flex flex-col items-center gap-4">
        <div className={`
          p-4 rounded-full transition-all duration-200
          ${isDragOver ? "bg-primary/20" : "bg-muted"}
        `}>
          <Upload className={`w-8 h-8 ${isDragOver ? "text-primary" : "text-muted-foreground"}`} />
        </div>
        
        <div>
          <p className="font-medium mb-1">
            {isDragOver ? "Drop image here" : "Drag & drop an image"}
          </p>
          <p className="text-sm text-muted-foreground">
            or click to browse • PNG recommended for best results
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="px-2 py-1 rounded bg-muted">PNG</span>
          <span className="px-2 py-1 rounded bg-muted">JPEG</span>
          <span className="px-2 py-1 rounded bg-muted">WebP</span>
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;
