import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

// Helper type for inputs
type LoginInput = z.infer<typeof api.users.login.input>;
type SignupInput = z.infer<typeof api.users.signup.input>;
type UpdateUserInput = z.infer<typeof api.users.update.input>;

export function useAuth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Simple "session" management via localStorage for this demo
  // Ideally, this would check an /api/me endpoint
  const userId = localStorage.getItem("userId");

  const userQuery = useQuery({
    queryKey: [api.users.get.path, userId],
    queryFn: async () => {
      if (!userId) return null;
      const url = buildUrl(api.users.get.path, { id: userId });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch user");
      return api.users.get.responses[200].parse(await res.json());
    },
    enabled: !!userId,
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginInput) => {
      const res = await fetch(api.users.login.path, {
        method: api.users.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid credentials");
        throw new Error("Login failed");
      }
      return api.users.login.responses[200].parse(await res.json());
    },
    onSuccess: (user) => {
      localStorage.setItem("userId", String(user.id));
      queryClient.setQueryData([api.users.get.path, String(user.id)], user);
      toast({ title: "Welcome back!", description: `Logged in as ${user.username}` });
    },
    onError: (error) => {
      toast({ title: "Login Failed", description: error.message, variant: "destructive" });
    },
  });

  const signupMutation = useMutation({
    mutationFn: async (data: SignupInput) => {
      const res = await fetch(api.users.signup.path, {
        method: api.users.signup.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = await res.json();
          throw new Error(err.message || "Validation failed");
        }
        throw new Error("Signup failed");
      }
      return api.users.signup.responses[201].parse(await res.json());
    },
    onSuccess: (user) => {
      localStorage.setItem("userId", String(user.id));
      queryClient.setQueryData([api.users.get.path, String(user.id)], user);
      toast({ title: "Account Created", description: "Welcome to FitFusion!" });
    },
    onError: (error) => {
      toast({ title: "Signup Failed", description: error.message, variant: "destructive" });
    },
  });

  const logout = () => {
    localStorage.removeItem("userId");
    queryClient.clear();
    toast({ title: "Logged Out", description: "See you next time!" });
    // Force a re-render or redirect is handled by protecting routes
    window.location.reload();
  };

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, ...data }: UpdateUserInput & { id: number }) => {
       const url = buildUrl(api.users.update.path, { id });
       const res = await fetch(url, {
         method: api.users.update.method,
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(data),
       });
       if (!res.ok) throw new Error("Failed to update profile");
       return api.users.update.responses[200].parse(await res.json());
    },
    onSuccess: (user) => {
      queryClient.setQueryData([api.users.get.path, String(user.id)], user);
      toast({ title: "Profile Updated", description: "Your changes have been saved." });
    }
  });

  return {
    user: userQuery.data,
    isLoading: userQuery.isLoading,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    signup: signupMutation.mutate,
    isSigningUp: signupMutation.isPending,
    logout,
    updateUser: updateUserMutation.mutate,
    isUpdating: updateUserMutation.isPending,
  };
}
