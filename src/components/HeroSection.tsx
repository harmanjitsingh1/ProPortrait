import { ArrowDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface HeroSectionProps {
  onGetStarted: () => void;
}

const HeroSection = ({ onGetStarted }: HeroSectionProps) => {
  return (
    <section className="relative flex min-h-[90vh] items-center justify-center overflow-hidden pt-28">
      {/* Background gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />

      <div className="container mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mx-auto max-w-3xl"
        >
          <h1 className="mb-6 font-display text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Turn your casual selfie into a{" "}
            <span className="bg-gradient-to-r from-primary to-electric-glow bg-clip-text text-transparent">
              professional headshot
            </span>{" "}
            instantly
          </h1>

          <p className="mx-auto mb-10 max-w-xl text-lg text-muted-foreground">
            Upload a single photo. Our AI generates a studio-quality,
            passport-style portrait in seconds. No photographer needed.
          </p>

          <Button
            size="lg"
            onClick={onGetStarted}
            className="h-12 px-8 text-base font-semibold shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30"
          >
            Get Started — It's Free
            <ArrowDown className="ml-2 h-4 w-4" />
          </Button>
        </motion.div>

        {/* Before/After mockup */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
          className="mx-auto mt-16 flex max-w-lg items-center justify-center gap-4 sm:gap-8"
        >
          <div className="text-center">
            <div className="mb-2 h-32 w-32 overflow-hidden rounded-2xl border-2 border-border bg-muted sm:h-40 sm:w-40">
              <div className="flex h-full w-full items-center justify-center text-6xl">
                🤳
              </div>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              Your Selfie
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="h-px w-12 bg-primary/40" />
            <Sparkles className="h-5 w-5 text-primary" />
            <div className="h-px w-12 bg-primary/40" />
          </div>
          <div className="text-center">
            <div className="mb-2 h-32 w-32 overflow-hidden rounded-2xl border-2 border-primary/30 bg-muted shadow-lg shadow-primary/10 sm:h-40 sm:w-40">
              <div className="flex h-full w-full items-center justify-center text-6xl">
                👔
              </div>
            </div>
            <span className="text-xs font-medium text-primary">
              Pro Portrait
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
