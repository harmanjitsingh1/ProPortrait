import { Briefcase, Shirt, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export type PortraitStyle = "corporate" | "casual" | "passport";

interface StyleSelectorProps {
  selected: PortraitStyle | null;
  onSelect: (style: PortraitStyle) => void;
}

const styles: { id: PortraitStyle; label: string; desc: string; icon: React.ElementType }[] = [
  { id: "corporate", label: "Corporate Suit", desc: "Professional business attire", icon: Briefcase },
  { id: "casual", label: "Smart Casual", desc: "Polished everyday look", icon: Shirt },
  { id: "passport", label: "Standard Passport", desc: "Clean passport-style photo", icon: User },
];

const StyleSelector = ({ selected, onSelect }: StyleSelectorProps) => {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {styles.map((style, i) => {
        const Icon = style.icon;
        const isActive = selected === style.id;
        return (
          <motion.button
            key={style.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => onSelect(style.id)}
            className={cn(
              "flex flex-col items-center gap-2 rounded-xl border-2 p-5 text-center transition-all",
              isActive
                ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
                : "border-border bg-card hover:border-primary/30 hover:bg-primary/5",
            )}
          >
            <div
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-lg transition-colors",
                isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-foreground">{style.label}</span>
            <span className="text-xs text-muted-foreground">{style.desc}</span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default StyleSelector;
