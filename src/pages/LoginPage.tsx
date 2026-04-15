import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  DraftingCompass, 
  Star,
  Eye,
  EyeOff
} from 'lucide-react';
import { cn } from '../lib/utils';
import { getSupabase } from '../lib/supabase';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' }> = ({ 
  children, 
  className, 
  variant = 'primary', 
  ...props 
}) => {
  const variants = {
    primary: 'cta-gradient text-white shadow-sleek hover:opacity-90 active:scale-[0.98]',
    secondary: 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest',
    outline: 'border border-outline-variant bg-white hover:bg-surface-container-low text-on-surface',
    ghost: 'hover:bg-surface-container-high text-on-surface-variant',
  };

  return (
    <button 
      className={cn(
        'flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg font-semibold transition-all text-sm',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }> = ({ label, error, ...props }) => (
  <div className="space-y-1.5 w-full">
    {label && <label className="text-xs font-semibold text-on-surface-variant px-0.5 uppercase tracking-wider">{label}</label>}
    <input 
      className={cn(
        "w-full px-4 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface placeholder:text-outline/60 text-sm",
        error && "border-error focus:ring-error/20"
      )}
      {...props}
    />
    {error && <p className="text-xs text-error font-medium px-1">{error}</p>}
  </div>
);

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);
    
    try {
      const client = getSupabase();
      const { error } = await client.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
      }
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : 'Failed to initialize Supabase');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const client = getSupabase();
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      });
      if (error) setAuthError(error.message);
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : 'Failed to initialize Supabase');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8 bg-background">
      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[1000px] grid md:grid-cols-2 min-h-[600px] overflow-hidden bg-white rounded-2xl shadow-sleek border border-outline-variant"
      >
        {/* Left Panel */}
        <section className="hidden md:flex flex-col justify-between p-12 bg-sidebar relative overflow-hidden">
          <div className="z-10">
            <div className="flex items-center gap-3 mb-16">
              <div className="w-8 h-8 bg-linear-to-br from-[#3b82f6] to-[#2563eb] rounded-lg flex items-center justify-center">
                <DraftingCompass className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">ArchitectFlow</span>
            </div>
            <div className="space-y-6">
              <h1 className="text-4xl font-bold text-white leading-tight">
                Precision in every milestone.
              </h1>
              <p className="text-base text-on-sidebar-variant max-w-md">
                The ultimate workspace for engineering teams to plan, track, and architect complex technical roadmaps.
              </p>
            </div>
          </div>

          <div className="z-10 mt-auto bg-white/5 p-6 rounded-xl border border-white/10">
            <div className="flex gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 text-primary fill-primary" />
              ))}
            </div>
            <p className="text-white text-sm italic leading-relaxed opacity-90">
              "ArchitectFlow has completely transformed how our engineering team visualizes dependencies. It's the first PM tool that actually feels like a workspace."
            </p>
            <div className="flex items-center gap-3 mt-4">
              <img 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=64&h=64&q=80" 
                alt="David Chen" 
                className="w-9 h-9 rounded-full border-2 border-white/20 object-cover"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="text-white text-xs font-bold">David Chen</p>
                <p className="text-on-sidebar-variant text-[10px]">Lead Architect, TechNova</p>
              </div>
            </div>
          </div>
        </section>

        {/* Right Panel */}
        <section className="flex flex-col items-center justify-center p-8 md:p-16 bg-white">
          <div className="w-full max-w-[340px] space-y-8">
            <div className="md:hidden flex items-center justify-center gap-2 mb-8">
              <div className="w-6 h-6 bg-linear-to-br from-[#3b82f6] to-[#2563eb] rounded-md flex items-center justify-center">
                <DraftingCompass className="text-white w-4 h-4" />
              </div>
              <span className="text-lg font-bold tracking-tight text-on-surface">ArchitectFlow</span>
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-on-surface">Welcome back</h2>
              <p className="text-on-surface-variant text-sm">Continue to your workspace</p>
            </div>

            <div className="space-y-4">
              <button 
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white border border-outline-variant hover:bg-surface-container-low transition-colors rounded-lg text-on-surface font-semibold text-sm"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Sign in with Google
              </button>

              <div className="relative flex items-center justify-center py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-outline-variant" />
                </div>
                <span className="relative bg-white px-3 text-[10px] font-bold uppercase tracking-widest text-outline">or</span>
              </div>

              <form className="space-y-4" onSubmit={handleEmailLogin}>
                <Input 
                  label="Email Address" 
                  placeholder="name@company.com" 
                  type="email" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center px-0.5">
                    <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Password</label>
                    <a href="#" className="text-xs font-semibold text-primary hover:underline">Forgot?</a>
                  </div>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'}
                      className="w-full px-4 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface placeholder:text-outline/60 text-sm"
                      placeholder="••••••••"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p className="text-xs text-error font-medium px-1 text-center">{authError}</p>
                )}

                <div className="flex items-center gap-2.5 py-1">
                  <input type="checkbox" id="remember" className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/20" />
                  <label htmlFor="remember" className="text-xs font-medium text-on-surface-variant select-none">Remember this device</label>
                </div>

                <Button type="submit" className="w-full py-3" disabled={isSubmitting}>
                  {isSubmitting ? 'Signing in...' : 'Sign in to Workspace'}
                </Button>
              </form>
            </div>

            <p className="text-center text-xs font-medium text-on-surface-variant">
              New to ArchitectFlow? {' '}
              <a href="#" className="text-primary font-bold hover:underline">Create an account</a>
            </p>
          </div>
        </section>
      </motion.main>
    </div>
  );
};

export default LoginPage;
