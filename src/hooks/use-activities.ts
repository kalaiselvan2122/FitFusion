import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertActivity } from "@shared/routes";

export function useActivities(userId: number | undefined) {
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  const activitiesQuery = useQuery({
    queryKey: [api.activities.list.path, userId],
    queryFn: async () => {
      if (!userId) return [];
      const params = new URLSearchParams({ userId: String(userId) });
      const res = await fetch(`${api.activities.list.path}?${params}`);
      if (!res.ok) throw new Error("Failed to fetch activities");
      return api.activities.list.responses[200].parse(await res.json());
    },
    enabled: !!userId,
  });

  const logActivityMutation = useMutation({
    mutationFn: async (data: InsertActivity) => {
      const res = await fetch(api.activities.log.path, {
        method: api.activities.log.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to log activity");
      return api.activities.log.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.activities.list.path] });
    },
  });

  // Helper to find today's activity from the list
  const todayActivity = activitiesQuery.data?.find(a => a.date === today);

  return {
    activities: activitiesQuery.data || [],
    isLoading: activitiesQuery.isLoading,
    logActivity: logActivityMutation.mutate,
    isLogging: logActivityMutation.isPending,
    todayActivity,
  };
}
