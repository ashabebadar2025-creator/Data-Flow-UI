import { useState } from "react";
import { usePlugins } from "@/hooks/use-plugins";
import { PluginCard } from "@/components/PluginCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { pluginCategories } from "@shared/schema";
import { Search, Filter, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Plugins() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  
  // Debounce search could be added here, but simple state is fine for now
  const { data: plugins, isLoading } = usePlugins({ 
    search: search || undefined, 
    category: selectedCategory 
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">Plugin Directory</h1>
          <p className="text-muted-foreground">Explore the complete collection of server resources.</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full lg:w-64 flex-shrink-0 space-y-8">
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Search className="w-4 h-4 text-primary" />
                Search
              </h3>
              <Input 
                placeholder="Search plugins..." 
                className="bg-black/20 border-white/10 focus:border-primary/50"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Filter className="w-4 h-4 text-primary" />
                Categories
              </h3>
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  className={`w-full justify-start ${!selectedCategory ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
                  onClick={() => setSelectedCategory(undefined)}
                >
                  All Categories
                </Button>
                {pluginCategories.map((cat) => (
                  <Button
                    key={cat}
                    variant="ghost"
                    className={`w-full justify-start ${selectedCategory === cat ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {plugins?.map((plugin) => (
                <PluginCard key={plugin.id} plugin={plugin} />
              ))}
              {plugins?.length === 0 && (
                <div className="col-span-full py-20 text-center bg-card/30 rounded-2xl border border-white/5 border-dashed">
                  <p className="text-muted-foreground">No plugins found matching your criteria.</p>
                  <Button 
                    variant="link" 
                    className="text-primary mt-2"
                    onClick={() => { setSearch(""); setSelectedCategory(undefined); }}
                  >
                    Clear filters
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
