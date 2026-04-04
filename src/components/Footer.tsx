import { Camera } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card/50 py-10">
      <div className="container mx-auto flex flex-col items-center gap-4 px-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">ProPortrait AI</span>
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} ProPortrait AI. All rights reserved.
        </p>
        <div className="flex gap-4">
          <button className="text-xs text-muted-foreground transition-colors hover:text-foreground">Privacy</button>
          <button className="text-xs text-muted-foreground transition-colors hover:text-foreground">Terms</button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
