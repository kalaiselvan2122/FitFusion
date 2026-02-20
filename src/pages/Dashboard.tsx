import { useAuth } from "@/hooks/use-auth";
import { useActivities } from "@/hooks/use-activities";
import { useTodos } from "@/hooks/use-todos";
import { StatCard } from "@/components/StatCard";
import { Footprints, Moon, Droplets, CheckCircle2, Circle, Trophy, Bell, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Dashboard() {
  const { user } = useAuth();
  const { todayActivity } = useActivities(user?.id);
  const { workoutTodos, mealTodos, toggleTodo, todos } = useTodos(user?.id);

  const upcomingReminders = todos
    .filter(t => !t.completed && t.reminderTime)
    .sort((a, b) => (a.reminderTime || "").localeCompare(b.reminderTime || ""))
    .slice(0, 3);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  // Calculate BMI
  const bmi = user?.height && user?.weight 
    ? (user.weight / ((user.height / 100) ** 2)).toFixed(1)
    : "--";

  const getBmiStatus = (bmiVal: string) => {
    if (bmiVal === "--") return "";
    const val = parseFloat(bmiVal);
    if (val < 18.5) return "Underweight";
    if (val < 25) return "Healthy Weight";
    if (val < 30) return "Overweight";
    return "Obese";
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Hello, {user?.name || user?.username} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's your daily summary for {format(new Date(), 'EEEE, MMMM do')}
          </p>
        </div>
        <Link href="/activity">
          <Button className="shadow-lg shadow-primary/25">Log Activity</Button>
        </Link>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <motion.div variants={item}>
          <StatCard 
            title="Steps" 
            value={todayActivity?.steps || 0} 
            subtitle="/ 10,000"
            icon={<Footprints className="w-6 h-6" />}
            color="primary"
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard 
            title="Sleep" 
            value={todayActivity?.sleepHours || 0} 
            subtitle="hours"
            icon={<Moon className="w-6 h-6" />}
            color="accent"
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard 
            title="Water" 
            value={todayActivity?.waterIntake || 0} 
            subtitle="glasses"
            icon={<Droplets className="w-6 h-6" />}
            color="blue"
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard 
            title="BMI" 
            value={bmi} 
            subtitle={getBmiStatus(bmi)}
            icon={<Trophy className="w-6 h-6" />}
            color="orange"
          />
        </motion.div>
      </motion.div>

      {upcomingReminders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-primary/20 bg-primary/5 shadow-sm">
            <CardHeader className="py-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" />
                Upcoming Reminders
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <div className="flex flex-wrap gap-4">
                {upcomingReminders.map(reminder => (
                  <div key={reminder.id} className="flex items-center gap-2 bg-white/50 px-4 py-2 rounded-full border border-primary/10">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="font-medium text-sm">{reminder.reminderTime}</span>
                    <span className="text-sm text-muted-foreground">—</span>
                    <span className="text-sm font-medium">{reminder.content}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="h-full shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Today's Workout</CardTitle>
            </CardHeader>
            <CardContent>
              {workoutTodos.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No workouts planned for today.</p>
                  <Link href="/workouts">
                    <Button variant="link" className="mt-2 text-primary">Plan a workout</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {workoutTodos.map(todo => (
                    <div key={todo.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <button onClick={() => toggleTodo({ id: todo.id, completed: !todo.completed })}>
                        {todo.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-primary" />
                        ) : (
                          <Circle className="w-6 h-6 text-muted-foreground" />
                        )}
                      </button>
                      <span className={("flex-1 font-medium", todo.completed && "line-through text-muted-foreground")}>
                        {todo.content}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="h-full shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Diet Plan</CardTitle>
            </CardHeader>
            <CardContent>
              {mealTodos.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No meals planned for today.</p>
                  <Link href="/diet">
                    <Button variant="link" className="mt-2 text-primary">Plan meals</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {mealTodos.map(todo => (
                    <div key={todo.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <button onClick={() => toggleTodo({ id: todo.id, completed: !todo.completed })}>
                        {todo.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-accent" />
                        ) : (
                          <Circle className="w-6 h-6 text-muted-foreground" />
                        )}
                      </button>
                      <span className={("flex-1 font-medium", todo.completed && "line-through text-muted-foreground")}>
                        {todo.content}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
