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
import { Plus, Trash2, Check, Dumbbell, Timer, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Workouts() {
  const { user } = useAuth();
  const { workoutTodos, createTodo, toggleTodo, deleteTodo } =
    useTodos(user?.id);
  const [newWorkout, setNewWorkout] = useState("");

  const { data: recs = [], isLoading } = useQuery({
    queryKey: ["ai-workouts", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const params = new URLSearchParams({
        fitnessGoal: user!.fitnessGoal!,
        age: String(user!.age ?? ""),
        gender: user!.gender ?? "",
        height: String(user!.height ?? ""),
        weight: String(user!.weight ?? ""),
        workoutPreference: user!.workoutPreference ?? "",
      });

      const res = await fetch(`/api/ai/workout-recommendations?${params}`);
      if (!res.ok) throw new Error("Failed to fetch workouts");
      return res.json();
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkout.trim() || !user) return;

    createTodo({
      userId: user.id,
      date: format(new Date(), "yyyy-MM-dd"),
      type: "workout",
      content: newWorkout,
    });
    setNewWorkout("");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Workouts</h1>
        <p className="text-muted-foreground mt-2">
          Plan your exercises and see what fits your goal.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* AI Recommendations */}
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-2 text-primary mb-2">
              <Dumbbell className="w-5 h-5" />
              <span className="font-semibold uppercase text-xs">
                Suggested for {user?.fitnessGoal?.replace("_", " ")}
              </span>
            </div>
            <CardTitle>Recommended</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading && (
              <p className="text-muted-foreground text-sm">
                Generating personalized workouts…
              </p>
            )}

            {/* 🔒 FRONTEND SAFETY: max 3 cards */}
            {recs.slice(0, 3).map((rec: any, i: number) => (
              <div
                key={i}
                className="bg-card/80 p-4 rounded-xl border border-border shadow-sm"
              >
                <h4 className="font-bold">{rec.title}</h4>
                <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Timer className="w-4 h-4" />
                    {rec.duration}
                  </div>
                  <div className="flex items-center gap-1">
                    <Flame className="w-4 h-4 text-orange-500" />
                    {rec.intensity}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Checklist */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Today's Plan</CardTitle>
              <CardDescription>What are you training today?</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdd} className="flex gap-3 mb-6">
                <Input
                  placeholder="Add exercise"
                  value={newWorkout}
                  onChange={(e) => setNewWorkout(e.target.value)}
                />
                <Button type="submit" size="icon">
                  <Plus />
                </Button>
              </form>

              <div className="space-y-3">
                {workoutTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-card border"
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
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                          todo.completed && "bg-primary text-white"
                        )}
                      >
                        {todo.completed && <Check className="w-4 h-4" />}
                      </button>
                      <span
                        className={cn(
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
                    >
                      <Trash2 />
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
