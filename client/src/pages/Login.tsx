import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Package } from "lucide-react";

export default function Login() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md bg-card border-white/10 shadow-2xl">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-emerald-700 flex items-center justify-center shadow-lg shadow-primary/20 mb-4">
            <Package className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-display font-bold">Welcome Back</CardTitle>
          <CardDescription className="text-base">
            Sign in to manage your plugins and downloads
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleLogin} 
            className="w-full h-12 text-base font-semibold bg-white text-black hover:bg-gray-100 transition-all"
          >
            <img src="https://authjs.dev/img/providers/google.svg" className="w-5 h-5 mr-3" alt="Google" />
            Continue with Google
          </Button>
          <p className="text-center text-xs text-muted-foreground mt-6">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
