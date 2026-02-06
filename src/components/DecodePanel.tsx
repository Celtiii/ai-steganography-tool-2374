import { useState } from "react";
import { Unlock, Loader2, Copy, Check, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import ImageUploader from "./ImageUploader";
import { decodeMessage } from "@/lib/steganography";

const DecodePanel = () => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isDecoding, setIsDecoding] = useState(false);
  const [decodedMessage, setDecodedMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleDecode = async () => {
    if (!selectedImage) {
      toast({
        title: "No image selected",
        description: "Please select an image to decode",
        variant: "destructive",
      });
      return;
    }

    setIsDecoding(true);
    setDecodedMessage(null);
    setError(null);

    try {
      const message = await decodeMessage(selectedImage, password || undefined);
      setDecodedMessage(message);
      toast({
        title: "Message decoded!",
        description: "Hidden message successfully extracted",
      });
    } catch (err) {
      console.error("Decoding error:", err);
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      toast({
        title: "Decoding failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsDecoding(false);
    }
  };

  const handleCopy = async () => {
    if (!decodedMessage) return;

    try {
      await navigator.clipboard.writeText(decodedMessage);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Message copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Copy failed",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleClear = () => {
    setSelectedImage(null);
    setDecodedMessage(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-medium mb-3 block">Select Encoded Image</Label>
        <ImageUploader
          onImageSelect={(file) => {
            setSelectedImage(file);
            setDecodedMessage(null);
            setError(null);
          }}
          selectedImage={selectedImage}
          onClear={handleClear}
        />
      </div>

      <div>
        <Label className="text-base font-medium mb-3 flex items-center gap-2">
          <Unlock className="w-4 h-4" />
          Password (if required)
        </Label>
        <div className="relative">
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="Enter decryption password..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-10 bg-muted/30 border-border focus:border-secondary"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Leave empty if the message was encoded without password protection
        </p>
      </div>

      <Button
        onClick={handleDecode}
        disabled={!selectedImage || isDecoding}
        className="w-full bg-gradient-to-r from-purple-500 to-secondary hover:from-purple-600 hover:to-purple-500 glow-purple"
      >
        {isDecoding ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Decoding...
          </>
        ) : (
          <>
            <Unlock className="w-4 h-4 mr-2" />
            Extract Hidden Message
          </>
        )}
      </Button>

      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4" />
            Decoding Failed
          </div>
          <p className="text-sm mt-1 opacity-90">{error}</p>
          {error.includes("No hidden message") && (
            <p className="text-sm mt-2 text-muted-foreground">
              This image may not contain a hidden message, or it may have been encoded with a different tool.
            </p>
          )}
          {error.includes("password") && (
            <p className="text-sm mt-2 text-muted-foreground">
              The message may be password-protected. Try entering the correct password.
            </p>
          )}
        </div>
      )}

      {decodedMessage && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium flex items-center gap-2">
              <Check className="w-4 h-4 text-green-400" />
              Decoded Message
            </Label>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="border-secondary text-secondary hover:bg-secondary/10"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-1" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </>
              )}
            </Button>
          </div>
          
          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 min-h-[100px]">
            <pre className="font-mono text-sm text-green-400 whitespace-pre-wrap break-words">
              {decodedMessage}
            </pre>
          </div>
          
          <p className="text-sm text-muted-foreground">
            {decodedMessage.length.toLocaleString()} characters extracted
          </p>
        </div>
      )}
    </div>
  );
};

export default DecodePanel;
