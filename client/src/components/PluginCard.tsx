import { Link } from "wouter";
import { type Plugin } from "@shared/schema";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Star, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

export function PluginCard({ plugin }: { plugin: Plugin }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Link href={`/plugins/${plugin.slug}`}>
        <Card className="h-full bg-card/50 border-white/5 overflow-hidden hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group cursor-pointer flex flex-col">
          <div className="aspect-video relative overflow-hidden bg-muted">
            <img 
              src={plugin.imageUrl || "https://placehold.co/600x400/1e1e2e/FFF?text=Plugin"} 
              alt={plugin.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-60" />
            <Badge className="absolute top-3 right-3 bg-black/50 backdrop-blur-md hover:bg-black/70 border-white/10 text-white">
              {plugin.category}
            </Badge>
          </div>
          
          <CardContent className="p-5 flex-grow">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-display font-bold text-lg text-white group-hover:text-primary transition-colors line-clamp-1">
                {plugin.name}
              </h3>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {plugin.shortDescription}
            </p>
          </CardContent>

          <CardFooter className="p-5 pt-0 mt-auto border-t border-white/5 flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-1">
                <Download className="w-3.5 h-3.5" />
                <span>1.2k</span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500/20" />
                <span>4.8</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="font-medium">View</span>
              <ExternalLink className="w-3 h-3" />
            </div>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
