import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface ResultsDisplayProps {
  originalPreview: string;
  generatedUrl: string;
  onReset: () => void;
}

const ResultsDisplay = ({ originalPreview, generatedUrl, onReset }: ResultsDisplayProps) => {
  const handleDownload = async () => {
    try {
      const res = await fetch(generatedUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "propotrait-ai-headshot.jpg";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // For data URLs or same-origin
      const a = document.createElement("a");
      a.href = generatedUrl;
      a.download = "propotrait-ai-headshot.jpg";
      a.click();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold text-foreground">Your Professional Portrait</h2>
        <p className="mt-1 text-sm text-muted-foreground">Side-by-side comparison</p>
      </div>

      <div className="flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10">
        <div className="text-center">
          <div className="mb-2 h-52 w-52 overflow-hidden rounded-2xl border-2 border-border shadow-sm sm:h-64 sm:w-64">
            <img src={originalPreview} alt="Original selfie" className="h-full w-full object-cover" />
          </div>
          <span className="text-xs font-medium text-muted-foreground">Original</span>
        </div>
        <div className="text-center">
          <div className="mb-2 h-52 w-52 overflow-hidden rounded-2xl border-2 border-primary/30 shadow-lg shadow-primary/10 sm:h-64 sm:w-64">
            <img src={generatedUrl} alt="Generated portrait" className="h-full w-full object-cover" />
          </div>
          <span className="text-xs font-medium text-primary">Generated</span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Button onClick={handleDownload} className="gap-2 shadow-md shadow-primary/20">
          <Download className="h-4 w-4" />
          Download Image
        </Button>
        <Button variant="outline" onClick={onReset} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Try Another Style
        </Button>
      </div>
    </motion.div>
  );
};

export default ResultsDisplay;
