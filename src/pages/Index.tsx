import { useCallback, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import UploadZone from "@/components/UploadZone";
import StyleSelector, { type PortraitStyle } from "@/components/StyleSelector";
import AspectRatioSelector, { type AspectRatio } from "@/components/AspectRatioSelector";
import ResultsDisplay from "@/components/ResultsDisplay";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Loader2, Lock } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { supabase, getSupabaseUrl } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

const STATUS_MESSAGES = [
  "Uploading secure image...",
  "Analyzing facial features...",
  "Applying professional attire...",
  "Finalizing details...",
];

const Index = () => {
  const uploadRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [compressedImage, setCompressedImage] = useState<string | null>(null);
  const [originalFile, setOriginalFile] = useState<Blob | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<PortraitStyle | null>(null);
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>("1:1");
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isProcessing) return;
    setStatusIndex(0);
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isProcessing]);

  const scrollToUpload = useCallback(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    uploadRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [user, navigate]);

  const handleImageReady = useCallback((preview: string, compressed: string) => {
    setImagePreview(preview);
    setCompressedImage(compressed);
    setGeneratedUrl(null);

    fetch(compressed)
      .then((res) => res.blob())
      .then((blob) => setOriginalFile(blob))
      .catch(() => {});
  }, []);

  const handleRemove = useCallback(() => {
    setImagePreview(null);
    setCompressedImage(null);
    setOriginalFile(null);
    setSelectedStyle(null);
    setGeneratedUrl(null);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!compressedImage || !selectedStyle || !user) return;

    setIsProcessing(true);
    try {
      const response = await fetch(`${getSupabaseUrl()}/functions/v1/generate-portrait`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
        body: JSON.stringify({
          imageBase64: compressedImage,
          style: selectedStyle,
          aspectRatio: selectedRatio,
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data?.error || "Generation failed");
      if (!data?.imageUrl) throw new Error("No image was returned. Please try a different photo.");

      const generatedImageUrl = data.imageUrl;
      setGeneratedUrl(generatedImageUrl);

      saveToHistory(generatedImageUrl).catch(console.error);
    } catch (err: any) {
      toast({
        title: "Generation failed",
        description: err?.message || "We couldn't generate your portrait. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  }, [compressedImage, selectedStyle, selectedRatio, user]);

  const saveToHistory = async (generatedBase64: string) => {
    if (!user || !originalFile) return;

    const timestamp = Date.now();
    const origPath = `${user.id}/originals/${timestamp}.jpg`;
    const genPath = `${user.id}/generated/${timestamp}.png`;

    await supabase.storage.from("portraits").upload(origPath, originalFile, {
      contentType: "image/jpeg",
    });

    const genRes = await fetch(generatedBase64.startsWith("data:") ? generatedBase64 : `data:image/png;base64,${generatedBase64}`);
    const genBlob = await genRes.blob();
    await supabase.storage.from("portraits").upload(genPath, genBlob, {
      contentType: "image/png",
    });

    await supabase.from("generation_history").insert({
      user_id: user.id,
      style: selectedStyle!,
      aspect_ratio: selectedRatio,
      original_image_path: origPath,
      generated_image_path: genPath,
    });
  };

  const handleReset = useCallback(() => {
    setSelectedStyle(null);
    setGeneratedUrl(null);
  }, []);

  const canGenerate = !!compressedImage && !!selectedStyle && !isProcessing;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection onGetStarted={scrollToUpload} />

      <section ref={uploadRef} className="py-20" id="upload">
        <div className="container mx-auto max-w-2xl px-4">
          {!user ? (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="flex flex-col items-center gap-6 rounded-2xl border border-border bg-card p-12 text-center shadow-sm"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Lock className="h-7 w-7 text-primary" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">Sign in to get started</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Create a free account to generate professional AI portraits
                </p>
              </div>
              <Button onClick={() => navigate("/auth")} className="shadow-md shadow-primary/20">
                Sign In / Sign Up
              </Button>
            </motion.div>
          ) : generatedUrl && imagePreview ? (
            <ResultsDisplay
              originalPreview={imagePreview}
              generatedUrl={generatedUrl}
              onReset={handleReset}
            />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="space-y-10"
            >
              <div className="space-y-3 text-center">
                <h2 className="font-display text-2xl font-bold text-foreground">
                  {imagePreview ? "Great photo!" : "Upload Your Selfie"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {imagePreview ? "Now choose a style and ratio below" : "A clear, front-facing photo works best"}
                </p>
              </div>

              <UploadZone
                imagePreview={imagePreview}
                onImageReady={handleImageReady}
                onRemove={handleRemove}
              />

              {imagePreview && (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <h3 className="text-center font-display text-lg font-semibold text-foreground">
                      Choose Your Style
                    </h3>
                    <StyleSelector selected={selectedStyle} onSelect={setSelectedStyle} />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-4"
                  >
                    <h3 className="text-center font-display text-lg font-semibold text-foreground">
                      Choose Aspect Ratio
                    </h3>
                    <AspectRatioSelector selected={selectedRatio} onSelect={setSelectedRatio} />
                  </motion.div>

                  <div className="flex justify-center">
                    <Button
                      size="lg"
                      disabled={!canGenerate}
                      onClick={handleGenerate}
                      className="h-12 w-full max-w-xs gap-2 text-base font-semibold shadow-lg shadow-primary/25 transition-all disabled:shadow-none"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span className="animate-pulse-slow">
                            {STATUS_MESSAGES[statusIndex]}
                          </span>
                        </>
                      ) : (
                        "Generate Portrait"
                      )}
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
