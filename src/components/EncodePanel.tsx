import { useState, useEffect } from "react";
import { Lock, Download, Loader2, Info, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import ImageUploader from "./ImageUploader";
import { encodeMessage, getImageCapacity, getImageDimensions } from "@/lib/steganography";

const EncodePanel = () => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isEncoding, setIsEncoding] = useState(false);
  const [encodedBlob, setEncodedBlob] = useState<Blob | null>(null);
  const [capacity, setCapacity] = useState(0);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (selectedImage) {
      getImageCapacity(selectedImage).then(setCapacity);
      getImageDimensions(selectedImage).then(setDimensions);
    } else {
      setCapacity(0);
      setDimensions(null);
    }
  }, [selectedImage]);

  const handleEncode = async () => {
    if (!selectedImage || !message.trim()) {
      toast({
        title: "Missing information",
        description: "Please select an image and enter a message",
        variant: "destructive",
      });
      return;
    }

    if (message.length > capacity) {
      toast({
        title: "Message too long",
        description: `Your message exceeds the image capacity of ${capacity} characters`,
        variant: "destructive",
      });
      return;
    }

    setIsEncoding(true);
    setEncodedBlob(null);

    try {
      const blob = await encodeMessage(selectedImage, message, password || undefined);
      setEncodedBlob(blob);
      toast({
        title: "Message encoded successfully!",
        description: "Your secret message has been hidden in the image",
      });
    } catch (error) {
      console.error("Encoding error:", error);
      toast({
        title: "Encoding failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setIsEncoding(false);
    }
  };

  const handleDownload = () => {
    if (!encodedBlob) return;

    const url = URL.createObjectURL(encodedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stego_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Download started",
      description: "Your encoded image is being downloaded",
    });
  };

  const handleClear = () => {
    setSelectedImage(null);
    setEncodedBlob(null);
  };

  const usagePercent = capacity > 0 ? Math.min((message.length / capacity) * 100, 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-medium mb-3 block">Select Image</Label>
        <ImageUploader
          onImageSelect={setSelectedImage}
          selectedImage={selectedImage}
          onClear={handleClear}
        />
        
        {dimensions && (
          <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
            <span>{dimensions.width} × {dimensions.height} px</span>
            <span>•</span>
            <span>Capacity: <span className="text-primary font-mono">{capacity.toLocaleString()}</span> characters</span>
          </div>
        )}
      </div>

      <div>
        <Label className="text-base font-medium mb-3 block">Secret Message</Label>
        <Textarea
          placeholder="Enter the message you want to hide..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="min-h-[120px] font-mono text-sm bg-muted/30 border-border focus:border-primary resize-none"
        />
        
        <div className="mt-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {message.length.toLocaleString()} / {capacity.toLocaleString()} characters
            </span>
            <span className={`font-mono ${usagePercent > 90 ? "text-destructive" : "text-primary"}`}>
              {usagePercent.toFixed(1)}%
            </span>
          </div>
          <Progress 
            value={usagePercent} 
            className={`h-2 ${usagePercent > 90 ? "[&>div]:bg-destructive" : "[&>div]:bg-primary"}`}
          />
        </div>
      </div>

      <div>
        <Label className="text-base font-medium mb-3 flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Password Protection (Optional)
        </Label>
        <div className="relative">
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="Enter encryption password..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-10 bg-muted/30 border-border focus:border-primary"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground flex items-center gap-2">
          <Info className="w-4 h-4" />
          If set, the same password will be required to decode the message
        </p>
      </div>

      <div className="flex gap-3">
        <Button
          onClick={handleEncode}
          disabled={!selectedImage || !message.trim() || isEncoding}
          className="flex-1 bg-gradient-to-r from-cyan-500 to-primary hover:from-cyan-600 hover:to-cyan-500 text-primary-foreground glow-cyan"
        >
          {isEncoding ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Encoding...
            </>
          ) : (
            <>
              <Lock className="w-4 h-4 mr-2" />
              Encode Message
            </>
          )}
        </Button>

        {encodedBlob && (
          <Button
            onClick={handleDownload}
            variant="outline"
            className="border-primary text-primary hover:bg-primary/10"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        )}
      </div>

      {encodedBlob && (
        <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400">
          <p className="font-medium">✓ Message successfully hidden!</p>
          <p className="text-sm mt-1 text-green-400/80">
            Your encoded image is ready to download. Share it safely - the message is invisible!
          </p>
        </div>
      )}
    </div>
  );
};

export default EncodePanel;
