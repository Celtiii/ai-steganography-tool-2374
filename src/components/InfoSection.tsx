import { Info, Shield, Zap, FileImage } from "lucide-react";

const InfoSection = () => {
  return (
    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="p-6 rounded-xl glass-card">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-lg bg-primary/20">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <h3 className="font-semibold">How It Works</h3>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          StegoCrypt uses LSB (Least Significant Bit) encoding to hide your message 
          in the image pixels. Changes are so subtle they're invisible to the human eye.
        </p>
      </div>

      <div className="p-6 rounded-xl glass-card">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-lg bg-purple-500/20">
            <Zap className="w-5 h-5 text-purple-400" />
          </div>
          <h3 className="font-semibold">100% Private</h3>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          All processing happens in your browser. Your images and messages 
          are never uploaded to any server. Your secrets stay with you.
        </p>
      </div>

      <div className="p-6 rounded-xl glass-card">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-lg bg-cyan-500/20">
            <FileImage className="w-5 h-5 text-cyan-400" />
          </div>
          <h3 className="font-semibold">Best Practices</h3>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Use PNG format for best results. JPEG compression may corrupt hidden data. 
          Larger images can store longer messages.
        </p>
      </div>

      <div className="md:col-span-3 p-4 rounded-lg bg-muted/30 border border-border">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">Important Notes:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Always save encoded images as PNG to preserve the hidden data</li>
              <li>Taking screenshots or re-compressing images will destroy hidden messages</li>
              <li>Message capacity depends on image size (larger images = more space)</li>
              <li>Remember your password - there's no way to recover it if lost</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfoSection;
