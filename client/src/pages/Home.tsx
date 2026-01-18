import { Hero } from "@/components/Hero";
import { PluginCard } from "@/components/PluginCard";
import { usePlugins } from "@/hooks/use-plugins";
import { Loader2, Zap, Shield, Heart } from "lucide-react";
import { motion, useAnimationControls } from "framer-motion";
import { useEffect, useState } from "react";

export default function Home() {
  const { data: plugins, isLoading } = usePlugins();
  const [isHovered, setIsHovered] = useState(false);

  // Show only 3 plugins on home page featured section
  const featuredPlugins = plugins?.slice(0, 3) || [];
  
  // Use all plugins for the scrolling marquee
  const marqueePlugins = plugins || [];

  return (
    <div className="pb-20 overflow-hidden">
      <Hero />
      
      {/* Features Grid */}
      <section className="py-16 border-y border-white/5 bg-black/20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                icon: Zap, 
                title: "High Performance", 
                desc: "Optimized code designed to run smoothly on servers of any size." 
              },
              { 
                icon: Shield, 
                title: "Verified Security", 
                desc: "Every plugin is manually reviewed for malicious code and vulnerabilities." 
              },
              { 
                icon: Heart, 
                title: "Community Driven", 
                desc: "Direct feedback loops with developers to build what you actually need." 
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="p-6 rounded-2xl bg-card/30 border border-white/5 hover:border-white/10 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-display font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Scrolling Marquee Section */}
      {!isLoading && marqueePlugins.length > 0 && (
        <section className="py-24 bg-black/40 border-t border-white/5">
          <div className="container mx-auto px-4 mb-12">
            <h2 className="text-3xl font-display font-bold text-center tracking-tight">
              Explore Our <span className="text-primary">Plugin Collection</span>
            </h2>
            <p className="text-muted-foreground text-center mt-2 max-w-xl mx-auto">
              Discover high-quality resources developed by our expert community members.
            </p>
          </div>
          
          <div 
            className="relative flex overflow-hidden group py-10"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <motion.div
              className="flex gap-8 px-8"
              animate={{
                x: isHovered ? undefined : [0, -1080], 
              }}
              transition={{
                x: {
                  repeat: Infinity,
                  repeatType: "loop",
                  duration: 35,
                  ease: "linear",
                },
              }}
            >
              {[...marqueePlugins, ...marqueePlugins, ...marqueePlugins].map((plugin, i) => (
                <div key={`${plugin.id}-${i}`} className="w-72 flex-shrink-0">
                  <motion.div
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="h-full"
                  >
                    <PluginCard plugin={plugin} />
                  </motion.div>
                </div>
              ))}
            </motion.div>
            
            {/* Fade overlays for the edges */}
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          </div>
        </section>
      )}
    </div>
  );
}
