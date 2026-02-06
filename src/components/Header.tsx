import { Shield, Lock, Eye } from "lucide-react";

const Header = () => {
  return (
    <header className="text-center mb-8 animate-fade-in">
      <div className="flex items-center justify-center gap-3 mb-4">
        <div className="relative">
          <Shield className="w-12 h-12 text-primary" />
          <Lock className="w-5 h-5 text-secondary absolute -bottom-1 -right-1" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 via-primary to-purple-500 bg-clip-text text-transparent">
          StegoCrypt
        </h1>
      </div>
      
      <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-6">
        Hide secret messages within images using advanced steganography.
        Your data remains invisible to the naked eye.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full glass">
          <Eye className="w-4 h-4 text-primary" />
          <span>Visually Undetectable</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full glass">
          <Lock className="w-4 h-4 text-purple-400" />
          <span>Password Protection</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full glass">
          <Shield className="w-4 h-4 text-cyan-400" />
          <span>Client-Side Processing</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
