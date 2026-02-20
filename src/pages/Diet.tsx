import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useTodos } from "@/hooks/use-todos";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Plus, Trash2, Check, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Diet() {
  const { user } = useAuth();
  const { mealTodos, createTodo, toggleTodo, deleteTodo } =
    useTodos(user?.id);
  const [newMeal, setNewMeal] = useState("");

  const { data: recommendations = [], isLoading } = useQuery({
    queryKey: ["ai-diet", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const params = new URLSearchParams({
        fitnessGoal: user!.fitnessGoal!,
        age: String(user!.age ?? ""),
        gender: user!.gender ?? "",
        height: String(user!.height ?? ""),
        weight: String(user!.weight ?? ""),
        dietPreference: user!.dietPreference ?? "",
      });

      const res = await fetch(`/api/ai/diet-recommendations?${params}`);
      if (!res.ok) throw new Error("Failed to fetch diet recommendations");
      return res.json();
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeal.trim() || !user) return;

    createTodo({
      userId: user.id,
      date: format(new Date(), "yyyy-MM-dd"),
      type: "meal",
      content: newMeal,
    });
    setNewMeal("");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Diet Plan</h1>
        <p className="text-muted-foreground mt-2">
          Manage your meals and see recommendations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* AI Diet Recommendations */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border-green-200 dark:border-green-800">
            <CardHeader>
              <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-2">
                <Leaf className="w-5 h-5" />
                <span className="font-semibold uppercase text-xs tracking-wider">
                  For Your Goal: {user?.fitnessGoal?.replace("_", " ")}
                </span>
              </div>
              <CardTitle>Recommended Meals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading && (
                <p className="text-muted-foreground text-sm">
                  Generating personalized meals…
                </p>
              )}

              {/* 🔒 FRONTEND SAFETY */}
              {recommendations.slice(0, 3).map((rec: any, i: number) => (
                <div
                  key={i}
                  className="bg-white/60 dark:bg-black/20 p-4 rounded-xl backdrop-blur-sm border border-green-100 dark:border-green-800/50"
                >
                  <h4 className="font-bold text-foreground">{rec.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {rec.desc}
                  </p>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {rec.tags?.map((tag: string) => (
                      <span
                        key={tag}
                        className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Meal Checklist */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Today's Meals</CardTitle>
              <CardDescription>Track what you eat today</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdd} className="flex gap-3 mb-6">
                <Input
                  placeholder="Add a meal (e.g., Avocado Toast)"
                  value={newMeal}
                  onChange={(e) => setNewMeal(e.target.value)}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="shrink-0 bg-green-600 hover:bg-green-700 text-white"
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </form>

              <div className="space-y-3">
                {mealTodos.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    No meals logged yet today.
                  </p>
                )}
                {mealTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className="group flex items-center justify-between p-4 rounded-xl bg-card border border-border hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() =>
                          toggleTodo({
                            id: todo.id,
                            completed: !todo.completed,
                          })
                        }
                        className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                          todo.completed
                            ? "bg-green-500 border-green-500 text-white"
                            : "border-muted-foreground hover:border-green-500"
                        )}
                      >
                        {todo.completed && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <span
                        className={cn(
                          "font-medium text-lg transition-all",
                          todo.completed &&
                            "line-through text-muted-foreground"
                        )}
                      >
                        {todo.content}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteTodo(todo.id)}
                      className="opacity-0 group-hover:opacity-100 text-destructive hover:bg-destructive/10 transition-opacity"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
