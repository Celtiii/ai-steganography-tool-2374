import { useState } from "react";
import { Lock, Unlock } from "lucide-react";
import Header from "@/components/Header";
import EncodePanel from "@/components/EncodePanel";
import DecodePanel from "@/components/DecodePanel";
import InfoSection from "@/components/InfoSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Index = () => {
  const [activeTab, setActiveTab] = useState("encode");

  return (
    <div className="min-h-screen bg-background">
      {/* Background gradient effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-[128px]" />
      </div>

      <div className="relative z-10 container max-w-4xl mx-auto px-4 py-8 md:py-12">
        <Header />

        <div className="glass-card rounded-2xl p-6 md:p-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted/50 p-1">
              <TabsTrigger
                value="encode"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/30 flex items-center gap-2"
              >
                <Lock className="w-4 h-4" />
                Hide Message
              </TabsTrigger>
              <TabsTrigger
                value="decode"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500/20 data-[state=active]:to-secondary/20 data-[state=active]:text-secondary data-[state=active]:border data-[state=active]:border-secondary/30 flex items-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                Extract Message
              </TabsTrigger>
            </TabsList>

            <TabsContent value="encode" className="animate-fade-in">
              <EncodePanel />
            </TabsContent>

            <TabsContent value="decode" className="animate-fade-in">
              <DecodePanel />
            </TabsContent>
          </Tabs>
        </div>

        <InfoSection />

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p>
            StegoCrypt — Secure steganography in your browser.
            <br />
            Your data never leaves your device.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Index;