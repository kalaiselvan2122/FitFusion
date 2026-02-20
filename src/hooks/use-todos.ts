import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertTodo } from "@shared/routes";

export function useTodos(userId: number | undefined) {
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  const todosQuery = useQuery({
    queryKey: [api.todos.list.path, userId],
    queryFn: async () => {
      if (!userId) return [];
      const params = new URLSearchParams({ userId: String(userId) });
      const res = await fetch(`${api.todos.list.path}?${params}`);
      if (!res.ok) throw new Error("Failed to fetch todos");
      return api.todos.list.responses[200].parse(await res.json());
    },
    enabled: !!userId,
  });

  const createTodoMutation = useMutation({
    mutationFn: async (data: InsertTodo) => {
      const res = await fetch(api.todos.create.path, {
        method: api.todos.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create todo");
      return api.todos.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.todos.list.path] });
    },
  });

  const toggleTodoMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: number; completed: boolean }) => {
      const url = buildUrl(api.todos.toggle.path, { id });
      const res = await fetch(url, {
        method: api.todos.toggle.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });
      if (!res.ok) throw new Error("Failed to update todo");
      return api.todos.toggle.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.todos.list.path] });
    },
  });

  const deleteTodoMutation = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.todos.delete.path, { id });
      const res = await fetch(url, { method: api.todos.delete.method });
      if (!res.ok) throw new Error("Failed to delete todo");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.todos.list.path] });
    },
  });

  // Filter for today's todos
  const todayTodos = todosQuery.data?.filter(t => t.date === today) || [];
  const workoutTodos = todayTodos.filter(t => t.type === 'workout');
  const mealTodos = todayTodos.filter(t => t.type === 'meal');

  return {
    todos: todosQuery.data || [],
    isLoading: todosQuery.isLoading,
    createTodo: createTodoMutation.mutate,
    toggleTodo: toggleTodoMutation.mutate,
    deleteTodo: deleteTodoMutation.mutate,
    workoutTodos,
    mealTodos,
  };
}
