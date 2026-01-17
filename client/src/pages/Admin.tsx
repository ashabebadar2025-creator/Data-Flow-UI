import { useAuth } from "@/hooks/use-auth";
import { usePlugins, useCreatePlugin, useDeletePlugin } from "@/hooks/use-plugins";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LayoutDashboard, Package, MessageSquare, Plus, Trash2, Edit2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPluginSchema, pluginCategories } from "@shared/schema";
import { z } from "zod";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const pluginFormSchema = insertPluginSchema;
type PluginFormValues = z.infer<typeof pluginFormSchema>;

export default function AdminDashboard() {
  const { user } = useAuth();
  const { data: plugins } = usePlugins();
  const createPlugin = useCreatePlugin();
  const deletePlugin = useDeletePlugin();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<PluginFormValues>({
    resolver: zodResolver(pluginFormSchema),
  });

  const onSubmitPlugin = (data: PluginFormValues) => {
    createPlugin.mutate(data, {
      onSuccess: () => {
        setIsDialogOpen(false);
        form.reset();
      }
    });
  };

  // Mock Data for Charts
  const statsData = [
    { name: 'Jan', downloads: 400 },
    { name: 'Feb', downloads: 300 },
    { name: 'Mar', downloads: 600 },
    { name: 'Apr', downloads: 800 },
    { name: 'May', downloads: 500 },
  ];

  if (!user) return <div className="p-8">Unauthorized</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
        <Button variant="outline">Settings</Button>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-card border border-white/5 mb-8">
          <TabsTrigger value="overview" className="gap-2">
            <LayoutDashboard className="w-4 h-4" /> Overview
          </TabsTrigger>
          <TabsTrigger value="plugins" className="gap-2">
            <Package className="w-4 h-4" /> Plugins
          </TabsTrigger>
          <TabsTrigger value="feedback" className="gap-2">
            <MessageSquare className="w-4 h-4" /> Feedback
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-card/50 border-white/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Plugins</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{plugins?.length || 0}</div>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-white/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Downloads</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">12.5k</div>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-white/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">842</div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/50 border-white/5 h-[400px]">
            <CardHeader>
              <CardTitle>Download Trends</CardTitle>
            </CardHeader>
            <CardContent className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="name" stroke="#888888" />
                  <YAxis stroke="#888888" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#11111c', borderColor: '#ffffff20' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="downloads" fill="#2ECC71" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plugins">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Manage Plugins</h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Plugin
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Plugin</DialogTitle>
                  <DialogDescription>Fill in the details for your new plugin listing.</DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmitPlugin)} className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input placeholder="Plugin Name" {...form.register("name")} />
                    </div>
                    <div className="space-y-2">
                      <Label>Slug</Label>
                      <Input placeholder="plugin-name" {...form.register("slug")} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Short Description</Label>
                    <Input placeholder="Brief summary..." {...form.register("shortDescription")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Full Description</Label>
                    <Textarea placeholder="Markdown supported..." className="min-h-[150px]" {...form.register("description")} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select onValueChange={(val) => form.setValue("category", val as any)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          {pluginCategories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Image URL</Label>
                      <Input placeholder="https://..." {...form.register("imageUrl")} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createPlugin.isPending}>
                      {createPlugin.isPending ? "Creating..." : "Create Plugin"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="rounded-xl border border-white/5 overflow-hidden">
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plugins?.map((plugin) => (
                  <TableRow key={plugin.id} className="border-b border-white/5 hover:bg-white/5">
                    <TableCell className="font-medium">{plugin.name}</TableCell>
                    <TableCell>{plugin.category}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${plugin.isPublished ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                        {plugin.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="sm"><Edit2 className="w-4 h-4" /></Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-destructive hover:text-destructive"
                        onClick={() => deletePlugin.mutate(plugin.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="feedback">
           <div className="text-center py-20 text-muted-foreground">Feedback moderation tools coming soon.</div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
