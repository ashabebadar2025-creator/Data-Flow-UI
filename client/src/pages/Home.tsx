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

      {/* Featured Plugins */}
      <section className="py-20 container mx-auto px-4">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-display font-bold mb-2">Featured Plugins</h2>
            <p className="text-muted-foreground">Hand-picked premium resources for your server.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPlugins.map((plugin) => (
              <PluginCard key={plugin.id} plugin={plugin} />
            ))}
            {featuredPlugins.length === 0 && (
              <div className="col-span-3 text-center py-20 bg-card/30 rounded-2xl border border-white/5 border-dashed">
                <p className="text-muted-foreground">No plugins found. Be the first to publish one!</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Scrolling Marquee Section */}
      {!isLoading && marqueePlugins.length > 0 && (
        <section className="py-20 bg-black/40 border-t border-white/5">
          <div className="container mx-auto px-4 mb-10">
            <h2 className="text-2xl font-display font-bold text-center">More Discoveries</h2>
          </div>
          
          <div 
            className="relative flex overflow-hidden group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <motion.div
              className="flex gap-6 py-4 px-6"
              animate={{
                x: isHovered ? undefined : [0, -1035], // Width of items + gap
              }}
              transition={{
                x: {
                  repeat: Infinity,
                  repeatType: "loop",
                  duration: 25,
                  ease: "linear",
                },
              }}
            >
              {/* Duplicate the list for seamless loop */}
              {[...marqueePlugins, ...marqueePlugins, ...marqueePlugins].map((plugin, i) => (
                <div key={`${plugin.id}-${i}`} className="w-80 flex-shrink-0">
                  <PluginCard plugin={plugin} />
                </div>
              ))}
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
}
