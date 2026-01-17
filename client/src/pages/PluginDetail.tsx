import { useParams, Link } from "wouter";
import { usePlugin } from "@/hooks/use-plugins";
import { useCreateVersion } from "@/hooks/use-versions";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Download, ArrowLeft, Calendar, User, CheckCircle2, Upload } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertVersionSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const versionFormSchema = insertVersionSchema.omit({ pluginId: true });
type VersionFormValues = z.infer<typeof versionFormSchema>;

export default function PluginDetail() {
  const { slug } = useParams();
  const { data: plugin, isLoading } = usePlugin(slug || "");
  const { user } = useAuth();
  const createVersion = useCreateVersion();
  const [versionDialogOpen, setVersionDialogOpen] = useState(false);

  const form = useForm<VersionFormValues>({
    resolver: zodResolver(versionFormSchema),
  });

  if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  if (!plugin) return <div className="container py-20 text-center"><h1>Plugin not found</h1><Link href="/plugins">Back to plugins</Link></div>;

  const isAuthor = user && plugin.authorId === user.id;

  const onSubmitVersion = (data: VersionFormValues) => {
    createVersion.mutate({ ...data, pluginId: plugin.id }, {
      onSuccess: () => {
        setVersionDialogOpen(false);
        form.reset();
      }
    });
  };

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-card/50 border-b border-white/5 py-12">
        <div className="container mx-auto px-4">
          <Link href="/plugins" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Directory
          </Link>
          
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-32 h-32 rounded-2xl overflow-hidden flex-shrink-0 bg-muted border border-white/10 shadow-xl">
               <img 
                src={plugin.imageUrl || "https://placehold.co/600x400/1e1e2e/FFF?text=Plugin"} 
                alt={plugin.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                <h1 className="text-4xl font-display font-bold">{plugin.name}</h1>
                <Badge variant="secondary" className="w-fit bg-primary/10 text-primary border-primary/20">{plugin.category}</Badge>
              </div>
              <p className="text-lg text-muted-foreground max-w-2xl mb-6">{plugin.shortDescription}</p>
              
              <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>By <span className="text-white font-medium">Author Name</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Released {format(new Date(plugin.createdAt || new Date()), "MMM d, yyyy")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  <span>Tested on 1.20.4</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 w-full md:w-auto">
              <Button size="lg" className="w-full md:w-48 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                <Download className="w-4 h-4 mr-2" />
                Download Latest
              </Button>
              {isAuthor && (
                <Dialog open={versionDialogOpen} onOpenChange={setVersionDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Upload className="w-4 h-4 mr-2" />
                      Release Update
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Release New Version</DialogTitle>
                      <DialogDescription>Upload a new version of your plugin.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={form.handleSubmit(onSubmitVersion)} className="space-y-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Version Number</Label>
                          <Input placeholder="1.0.1" {...form.register("version")} />
                        </div>
                        <div className="space-y-2">
                          <Label>Minecraft Version</Label>
                          <Input placeholder="1.20.4" {...form.register("minecraftVersion")} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Download URL</Label>
                        <Input placeholder="https://..." {...form.register("downloadUrl")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Changelog</Label>
                        <Textarea placeholder="What's new?" {...form.register("changelog")} />
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={createVersion.isPending}>
                          {createVersion.isPending ? "Releasing..." : "Release Version"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <div className="container mx-auto px-4 py-12">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-white/5 border border-white/5 p-1 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="versions">Version History</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card className="bg-card/30 border-white/5">
              <CardContent className="p-8 prose prose-invert max-w-none">
                <div className="whitespace-pre-wrap">{plugin.description}</div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="versions">
            <div className="space-y-4">
              {plugin.versions && plugin.versions.length > 0 ? (
                plugin.versions.map((v) => (
                  <Card key={v.id} className="bg-card/30 border-white/5">
                    <CardContent className="p-6 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-bold text-lg">{v.version}</h3>
                          <Badge variant="outline">{v.minecraftVersion}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Released {format(new Date(v.createdAt || new Date()), "MMM d, yyyy")}
                        </p>
                        {v.changelog && <p className="text-sm mt-2">{v.changelog}</p>}
                      </div>
                      <Button variant="secondary" size="sm" asChild>
                        <a href={v.downloadUrl} target="_blank" rel="noopener noreferrer">
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground bg-card/20 rounded-xl">
                  No versions released yet.
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="reviews">
             <div className="text-center py-12 text-muted-foreground bg-card/20 rounded-xl">
               Reviews coming soon...
             </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
