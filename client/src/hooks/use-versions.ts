import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type VersionInput } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useCreateVersion() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ pluginId, ...data }: VersionInput & { pluginId: number }) => {
      const url = buildUrl(api.versions.create.path, { pluginId });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create version");
      }
      return api.versions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.plugins.get.path] });
      toast({
        title: "Success",
        description: "New version released",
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
