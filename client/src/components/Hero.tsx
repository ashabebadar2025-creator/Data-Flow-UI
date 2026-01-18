import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "wouter";
import logoPng from "@assets/chatgpt-image-latest_(20251216)_b_REMOVE_THIS_IMAGE_BA_1768731923334.png";

export function Hero() {
  return (
    <section className="relative py-20 lg:py-32 overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex justify-center mb-8">
              <motion.div
                initial={{ scale: 0.8, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  type: "spring",
                  stiffness: 260,
                  damping: 20,
                  delay: 0.2
                }}
                className="w-32 h-32 md:w-40 md:h-40 relative group"
              >
                <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-2xl group-hover:bg-primary/30 transition-colors" />
                <img 
                  src={logoPng} 
                  alt="BetterPlugins" 
                  className="w-full h-full object-contain relative z-10 drop-shadow-2xl"
                />
              </motion.div>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Premium Minecraft Plugins</span>
            </div>
            
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-7xl leading-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
              Level Up Your <br />
              <span className="text-primary">Server Experience</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-muted-foreground mb-10 leading-relaxed max-w-2xl mx-auto">
              Discover, download, and manage the best plugins for your Minecraft server. 
              Verified quality, secure code, and dedicated support.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/plugins">
                <Button size="lg" className="w-full sm:w-auto text-base h-12 px-8 rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
                  Browse Plugins
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/feedback">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-base h-12 px-8 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-white backdrop-blur-sm">
                  Request Features
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Background Elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-[1000px] max-h-[1000px] bg-gradient-to-tr from-primary/10 via-secondary/5 to-transparent rounded-full blur-[100px] pointer-events-none opacity-50" />
    </section>
  );
}
