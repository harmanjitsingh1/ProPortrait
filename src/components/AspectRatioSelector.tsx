import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9" | "2:3" | "3:2";

interface AspectRatioSelectorProps {
  selected: AspectRatio | null;
  onSelect: (ratio: AspectRatio) => void;
}

const ratios: { id: AspectRatio; label: string; desc: string; w: number; h: number }[] = [
  { id: "1:1", label: "1:1", desc: "Square", w: 28, h: 28 },
  { id: "3:4", label: "3:4", desc: "Portrait", w: 21, h: 28 },
  { id: "4:3", label: "4:3", desc: "Landscape", w: 28, h: 21 },
  { id: "2:3", label: "2:3", desc: "Tall Portrait", w: 18, h: 28 },
  { id: "3:2", label: "3:2", desc: "Wide", w: 28, h: 18 },
  { id: "9:16", label: "9:16", desc: "Phone", w: 16, h: 28 },
  { id: "16:9", label: "16:9", desc: "Widescreen", w: 28, h: 16 },
];

const AspectRatioSelector = ({ selected, onSelect }: AspectRatioSelectorProps) => {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {ratios.map((r, i) => {
        const isActive = selected === r.id;
        return (
          <motion.button
            key={r.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelect(r.id)}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-lg border-2 px-3 py-2.5 transition-all",
              isActive
                ? "border-primary bg-primary/5 shadow-sm shadow-primary/10"
                : "border-border bg-card hover:border-primary/30"
            )}
          >
            <div
              className={cn(
                "rounded-sm border transition-colors",
                isActive ? "border-primary bg-primary/20" : "border-muted-foreground/30 bg-muted"
              )}
              style={{ width: r.w, height: r.h }}
            />
            <span className="text-xs font-semibold text-foreground">{r.label}</span>
            <span className="text-[10px] text-muted-foreground">{r.desc}</span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default AspectRatioSelector;
