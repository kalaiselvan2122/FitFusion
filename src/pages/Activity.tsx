import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useActivities } from "@/hooks/use-activities";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Footprints, Moon, Droplets } from "lucide-react";
import { format } from "date-fns";

export default function Activity() {
  const { user } = useAuth();
  const { todayActivity, logActivity, isLogging } = useActivities(user?.id);
  
  const [steps, setSteps] = useState(todayActivity?.steps?.toString() || "");
  const [sleep, setSleep] = useState(todayActivity?.sleepHours?.toString() || "");
  const [water, setWater] = useState(todayActivity?.waterIntake?.toString() || "");

  const handleSave = () => {
    if (!user) return;
    
    logActivity({
      userId: user.id,
      date: format(new Date(), 'yyyy-MM-dd'),
      steps: steps ? parseInt(steps) : 0,
      sleepHours: sleep ? parseInt(sleep) : 0,
      waterIntake: water ? parseInt(water) : 0,
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Log Activity</h1>
        <p className="text-muted-foreground mt-2">Track your daily progress for {format(new Date(), 'MMMM do, yyyy')}</p>
      </div>

      <div className="grid gap-6">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Footprints className="w-6 h-6 text-primary" />
            </div>
            <div>
              <CardTitle>Daily Steps</CardTitle>
              <CardDescription>Keep moving to reach your goal!</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input 
                type="number" 
                placeholder="0" 
                value={steps} 
                onChange={(e) => setSteps(e.target.value)}
                className="text-lg"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center gap-4">
            <div className="p-3 bg-accent/10 rounded-xl">
              <Moon className="w-6 h-6 text-accent-foreground" />
            </div>
            <div>
              <CardTitle>Sleep Hours</CardTitle>
              <CardDescription>Good sleep is key to recovery.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input 
                type="number" 
                placeholder="0" 
                value={sleep} 
                onChange={(e) => setSleep(e.target.value)}
                className="text-lg"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <Droplets className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <CardTitle>Water Intake</CardTitle>
              <CardDescription>Number of glasses (approx. 250ml)</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input 
                type="number" 
                placeholder="0" 
                value={water} 
                onChange={(e) => setWater(e.target.value)}
                className="text-lg"
              />
            </div>
          </CardContent>
        </Card>

        <Button 
          size="lg" 
          onClick={handleSave} 
          disabled={isLogging}
          className="w-full text-lg h-14 shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5"
        >
          {isLogging ? "Saving..." : "Save Today's Activity"}
        </Button>
      </div>
    </div>
  );
}
