import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Loader2, Download, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface HistoryItem {
  id: string;
  style: string;
  aspect_ratio: string;
  original_image_path: string;
  generated_image_path: string;
  created_at: string;
}

const History = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchHistory = async () => {
      const { data } = await supabase
        .from("generation_history")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setItems((data as HistoryItem[]) || []);
      setLoading(false);
    };
    fetchHistory();
  }, [user]);

  const getPublicUrl = (path: string) => {
    const { data } = supabase.storage.from("portraits").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleDownload = async (path: string) => {
    const url = getPublicUrl(path);
    const a = document.createElement("a");
    a.href = url;
    a.download = path.split("/").pop() || "portrait.png";
    a.target = "_blank";
    a.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="pt-24 pb-20">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-8">
            <h1 className="font-display text-2xl font-bold text-foreground">Generation History</h1>
            <p className="mt-1 text-sm text-muted-foreground">Browse and download your past AI portraits</p>
          </div>
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-20">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <ImageOff className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No generations yet. Create your first portrait!</p>
              <Button variant="outline" onClick={() => window.location.href = "/"}>Go to Home</Button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={getPublicUrl(item.generated_image_path)}
                      alt="Generated portrait"
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3">
                    <div>
                      <p className="text-sm font-medium capitalize text-foreground">{item.style}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.aspect_ratio} · {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDownload(item.generated_image_path)}
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default History;
