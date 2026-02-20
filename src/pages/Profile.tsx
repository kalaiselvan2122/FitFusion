import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { UserCircle, Camera, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Profile() {
  const { user, updateUser, isUpdating } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Local state for form
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    height: "",
    weight: "",
    fitnessGoal: "",
    workoutPreference: "",
    dietPreference: "",
    profileImage: "",
  });

  const [isUploading, setIsUploading] = useState(false);

  // Sync with user data
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        age: user.age?.toString() || "",
        gender: user.gender || "",
        height: user.height?.toString() || "",
        weight: user.weight?.toString() || "",
        fitnessGoal: user.fitnessGoal || "maintain",
        workoutPreference: user.workoutPreference || "gym",
        dietPreference: user.dietPreference || "non_veg",
        profileImage: user.profileImage || "",
      });
    }
  }, [user]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) { // 1MB limit for base64
      toast({
        variant: "destructive",
        title: "Image too large",
        description: "Please select an image under 1MB."
      });
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setFormData(prev => ({ ...prev, profileImage: base64 }));
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    updateUser({
      id: user.id,
      name: formData.name,
      age: formData.age ? parseInt(formData.age) : undefined,
      gender: formData.gender,
      height: formData.height ? parseInt(formData.height) : undefined,
      weight: formData.weight ? parseInt(formData.weight) : undefined,
      fitnessGoal: formData.fitnessGoal,
      workoutPreference: formData.workoutPreference,
      dietPreference: formData.dietPreference,
      profileImage: formData.profileImage,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Your Profile</h1>
        <p className="text-muted-foreground mt-2">Update your physical stats to get better recommendations.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <Card className="w-full md:w-1/3 h-fit border-primary/20 bg-primary/5">
          <CardContent className="pt-6 flex flex-col items-center text-center">
             <div className="relative group">
               <Avatar className="w-32 h-32 shadow-xl mb-4 border-4 border-white">
                 <AvatarImage src={formData.profileImage} alt={user?.username} />
                 <AvatarFallback className="text-3xl bg-white">
                   {user?.username?.[0]?.toUpperCase()}
                 </AvatarFallback>
               </Avatar>
               <button 
                 onClick={() => fileInputRef.current?.click()}
                 className="absolute bottom-4 right-0 p-2 bg-primary text-primary-foreground rounded-full shadow-lg hover:scale-110 transition-transform disabled:opacity-50"
                 disabled={isUploading}
               >
                 {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
               </button>
               <input 
                 type="file" 
                 ref={fileInputRef} 
                 onChange={handleImageUpload} 
                 className="hidden" 
                 accept="image/*"
               />
             </div>
             <h2 className="text-2xl font-bold">{user?.username}</h2>
             <p className="text-muted-foreground">{formData.name || "Member"}</p>
             
             <div className="grid grid-cols-2 gap-4 mt-8 w-full">
               <div className="bg-white/50 p-3 rounded-xl">
                 <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Height</p>
                 <p className="text-xl font-bold">{formData.height || "--"} cm</p>
               </div>
               <div className="bg-white/50 p-3 rounded-xl">
                 <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Weight</p>
                 <p className="text-xl font-bold">{formData.weight || "--"} kg</p>
               </div>
             </div>
          </CardContent>
        </Card>

        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Edit Details</CardTitle>
            <CardDescription>Make changes to your personal information</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input 
                    value={formData.name} 
                    onChange={(e) => handleChange('name', e.target.value)} 
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input 
                    type="number"
                    value={formData.age} 
                    onChange={(e) => handleChange('age', e.target.value)} 
                    placeholder="25"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={formData.gender} onValueChange={(v) => handleChange('gender', v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Height (cm)</Label>
                  <Input 
                    type="number"
                    value={formData.height} 
                    onChange={(e) => handleChange('height', e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input 
                    type="number"
                    value={formData.weight} 
                    onChange={(e) => handleChange('weight', e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Fitness Goal</Label>
                  <Select value={formData.fitnessGoal} onValueChange={(v) => handleChange('fitnessGoal', v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lose_weight">Lose Weight</SelectItem>
                      <SelectItem value="gain_muscle">Gain Muscle</SelectItem>
                      <SelectItem value="maintain">Maintain</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex justify-end pt-4">
                <Button type="submit" size="lg" disabled={isUpdating} className="w-full md:w-auto">
                  {isUpdating ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
