import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type FeedbackInput } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useFeedback(params?: { pluginId?: number, type?: "REVIEW" | "BUG" | "SUGGESTION" }) {
  const queryString = new URLSearchParams(params as any).toString();
  return useQuery({
    queryKey: [api.feedback.list.path, params],
    queryFn: async () => {
      const url = `${api.feedback.list.path}?${queryString}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch feedback");
      return api.feedback.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateFeedback() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: FeedbackInput) => {
      const res = await fetch(api.feedback.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to submit feedback");
      }
      return api.feedback.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.feedback.list.path] });
      // Also invalidate the plugin details if this was for a plugin (to show new review count if we had that)
      if (variables.pluginId) {
        queryClient.invalidateQueries({ queryKey: [api.plugins.get.path] }); 
      }
      toast({
        title: "Submitted",
        description: "Your feedback has been posted",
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

export function useDeleteFeedback() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.feedback.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete feedback");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.feedback.list.path] });
      toast({
        title: "Deleted",
        description: "Feedback removed",
      });
    },
  });
}
