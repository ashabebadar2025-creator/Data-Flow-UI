import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type PluginInput, type PluginQueryParams } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function usePlugins(params?: PluginQueryParams) {
  const queryString = new URLSearchParams(params as Record<string, string>).toString();
  return useQuery({
    queryKey: [api.plugins.list.path, params],
    queryFn: async () => {
      const url = `${api.plugins.list.path}?${queryString}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch plugins");
      return api.plugins.list.responses[200].parse(await res.json());
    },
  });
}

export function usePlugin(slug: string) {
  return useQuery({
    queryKey: [api.plugins.get.path, slug],
    queryFn: async () => {
      const url = buildUrl(api.plugins.get.path, { slug });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch plugin");
      return api.plugins.get.responses[200].parse(await res.json());
    },
    enabled: !!slug,
  });
}

export function useCreatePlugin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: PluginInput) => {
      const res = await fetch(api.plugins.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create plugin");
      }
      return api.plugins.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.plugins.list.path] });
      toast({
        title: "Success",
        description: "Plugin created successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdatePlugin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<PluginInput>) => {
      const url = buildUrl(api.plugins.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update plugin");
      return api.plugins.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.plugins.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.plugins.get.path] }); // Invalidate specific plugin if needed
      toast({
        title: "Updated",
        description: "Plugin updated successfully",
      });
    },
  });
}

export function useDeletePlugin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.plugins.delete.path, { id });
      const res = await fetch(url, { 
        method: "DELETE",
        credentials: "include" 
      });

      if (!res.ok) throw new Error("Failed to delete plugin");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.plugins.list.path] });
      toast({
        title: "Deleted",
        description: "Plugin deleted successfully",
      });
    },
  });
}
