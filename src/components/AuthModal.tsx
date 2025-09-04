"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  LogIn,
  EyeOff,
  View,
  KeyRound,
  LockKeyhole,
  UserLock,
  FilePenLine,
  CircleX,
  Hand,
  Codesandbox,
} from "lucide-react";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSignIn?: (data: { email: string; password: string }) => Promise<void>;
  onSignUp?: (data: { email: string; password: string; confirmPassword: string }) => Promise<void>;
  onSocialSignIn?: (provider: 'google' | 'github' | 'linkedin') => Promise<void>;
  onPasswordReset?: (email: string) => Promise<void>;
  onGuestContinue?: () => void;
}

interface FormErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

type AuthStep = 'auth' | 'forgot-password' | 'success';

export default function AuthModal({
  open,
  onOpenChange,
  onSignIn,
  onSignUp,
  onSocialSignIn,
  onPasswordReset,
  onGuestContinue,
}: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [step, setStep] = useState<AuthStep>('auth');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  
  // Refs for accessibility
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const resetEmailRef = useRef<HTMLInputElement>(null);

  // Reset form when modal closes or tab changes
  useEffect(() => {
    if (!open) {
      setStep('auth');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setResetEmail('');
      setErrors({});
      setIsLoading(false);
      setShowPassword(false);
      setShowConfirmPassword(false);
    }
  }, [open]);

  useEffect(() => {
    setErrors({});
  }, [activeTab]);

  // Validation functions
  const validateEmail = (email: string): string | undefined => {
    if (!email) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    return undefined;
  };

  const validatePassword = (password: string): string | undefined => {
    if (!password) return 'Password is required';
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      return 'Password must contain uppercase, lowercase, and number';
    }
    return undefined;
  };

  const validateConfirmPassword = (password: string, confirmPassword: string): string | undefined => {
    if (!confirmPassword) return 'Please confirm your password';
    if (password !== confirmPassword) return 'Passwords do not match';
    return undefined;
  };

  // Form handlers
  const handleSignIn = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    const emailError = validateEmail(email);
    const passwordError = password ? undefined : 'Password is required';
    
    const newErrors: FormErrors = {};
    if (emailError) newErrors.email = emailError;
    if (passwordError) newErrors.password = passwordError;
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Focus first error field
      if (emailError) emailRef.current?.focus();
      else if (passwordError) passwordRef.current?.focus();
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    
    try {
      if (onSignIn) {
        await onSignIn({ email, password });
      } else {
        // Mock API call
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      
      onOpenChange(false);
      toast.success('Welcome back! You\'re successfully signed in.');
    } catch (error) {
      toast.error('Sign in failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  }, [email, password, onSignIn, onOpenChange]);

  const handleSignUp = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const confirmPasswordError = validateConfirmPassword(password, confirmPassword);
    
    const newErrors: FormErrors = {};
    if (emailError) newErrors.email = emailError;
    if (passwordError) newErrors.password = passwordError;
    if (confirmPasswordError) newErrors.confirmPassword = confirmPasswordError;
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Focus first error field
      if (emailError) emailRef.current?.focus();
      else if (passwordError) passwordRef.current?.focus();
      else if (confirmPasswordError) confirmPasswordRef.current?.focus();
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    
    try {
      if (onSignUp) {
        await onSignUp({ email, password, confirmPassword });
      } else {
        // Mock API call
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      setStep('success');
    } catch (error) {
      toast.error('Sign up failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [email, password, confirmPassword, onSignUp]);

  const handlePasswordReset = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    const emailError = validateEmail(resetEmail);
    if (emailError) {
      setErrors({ email: emailError });
      resetEmailRef.current?.focus();
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    
    try {
      if (onPasswordReset) {
        await onPasswordReset(resetEmail);
      } else {
        // Mock API call
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      
      toast.success('Password reset link sent to your email.');
      setStep('auth');
      setResetEmail('');
    } catch (error) {
      toast.error('Failed to send reset link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [resetEmail, onPasswordReset]);

  const handleSocialSignIn = useCallback(async (provider: 'google' | 'github' | 'linkedin') => {
    setIsLoading(true);
    
    try {
      if (onSocialSignIn) {
        await onSocialSignIn(provider);
      } else {
        // Mock API call
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      onOpenChange(false);
      toast.success(`Successfully signed in with ${provider.charAt(0).toUpperCase() + provider.slice(1)}.`);
    } catch (error) {
      toast.error(`Failed to sign in with ${provider}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  }, [onSocialSignIn, onOpenChange]);

  const handleGuestContinue = useCallback(() => {
    onOpenChange(false);
    if (onGuestContinue) {
      onGuestContinue();
    }
    toast.info('Continuing as guest. Sign up anytime to save your progress!');
  }, [onOpenChange, onGuestContinue]);

  const handleStartWithTemplate = useCallback(() => {
    onOpenChange(false);
    toast.success('Account created! Let\'s start building your resume.');
  }, [onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-display font-semibold text-center">
            {step === 'auth' ? 'Welcome' : step === 'forgot-password' ? 'Reset Password' : 'Welcome Aboard!'}
          </DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            {step === 'auth' 
              ? 'Sign in to your account or create a new one'
              : step === 'forgot-password'
              ? 'Enter your email to receive a password reset link'
              : 'Your account has been created successfully'
            }
          </DialogDescription>
        </DialogHeader>

        {step === 'auth' && (
          <div className="space-y-6">
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'signin' | 'signup')} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-muted">
                <TabsTrigger value="signin" className="font-medium">Sign In</TabsTrigger>
                <TabsTrigger value="signup" className="font-medium">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="space-y-4 mt-6">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email" className="text-sm font-medium">
                      Email
                    </Label>
                    <Input
                      id="signin-email"
                      ref={emailRef}
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={errors.email ? 'border-destructive focus:border-destructive' : ''}
                      disabled={isLoading}
                      aria-describedby={errors.email ? 'signin-email-error' : undefined}
                      autoComplete="email"
                    />
                    {errors.email && (
                      <p id="signin-email-error" className="text-sm text-destructive" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signin-password" className="text-sm font-medium">
                      Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="signin-password"
                        ref={passwordRef}
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={errors.password ? 'border-destructive focus:border-destructive pr-10' : 'pr-10'}
                        disabled={isLoading}
                        aria-describedby={errors.password ? 'signin-password-error' : undefined}
                        autoComplete="current-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLoading}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <View className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {errors.password && (
                      <p id="signin-password-error" className="text-sm text-destructive" role="alert">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={() => setStep('forgot-password')}
                      className="px-0 font-normal text-muted-foreground hover:text-foreground"
                      disabled={isLoading}
                    >
                      Forgot password?
                    </Button>
                  </div>

                  <Button
                    type="submit"
                    className="w-full font-medium"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Signing In...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <LogIn className="h-4 w-4" />
                        Sign In
                      </div>
                    )}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="space-y-4 mt-6">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-sm font-medium">
                      Email
                    </Label>
                    <Input
                      id="signup-email"
                      ref={emailRef}
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={errors.email ? 'border-destructive focus:border-destructive' : ''}
                      disabled={isLoading}
                      aria-describedby={errors.email ? 'signup-email-error' : undefined}
                      autoComplete="email"
                    />
                    {errors.email && (
                      <p id="signup-email-error" className="text-sm text-destructive" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-sm font-medium">
                      Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        ref={passwordRef}
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={errors.password ? 'border-destructive focus:border-destructive pr-10' : 'pr-10'}
                        disabled={isLoading}
                        aria-describedby={errors.password ? 'signup-password-error' : 'password-requirements'}
                        autoComplete="new-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLoading}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <View className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {errors.password ? (
                      <p id="signup-password-error" className="text-sm text-destructive" role="alert">
                        {errors.password}
                      </p>
                    ) : (
                      <p id="password-requirements" className="text-xs text-muted-foreground">
                        At least 8 characters with uppercase, lowercase, and number
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-sm font-medium">
                      Confirm Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="confirm-password"
                        ref={confirmPasswordRef}
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={errors.confirmPassword ? 'border-destructive focus:border-destructive pr-10' : 'pr-10'}
                        disabled={isLoading}
                        aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                        autoComplete="new-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        disabled={isLoading}
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <View className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {errors.confirmPassword && (
                      <p id="confirm-password-error" className="text-sm text-destructive" role="alert">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full font-medium"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Creating Account...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <UserLock className="h-4 w-4" />
                        Create Account
                      </div>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Button
                variant="outline"
                onClick={() => handleSocialSignIn('google')}
                disabled={isLoading}
                className="font-medium"
                aria-label="Sign in with Google"
              >
                <Codesandbox className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => handleSocialSignIn('github')}
                disabled={isLoading}
                className="font-medium"
                aria-label="Sign in with GitHub"
              >
                <Codesandbox className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => handleSocialSignIn('linkedin')}
                disabled={isLoading}
                className="font-medium"
                aria-label="Sign in with LinkedIn"
              >
                <Codesandbox className="h-4 w-4" />
              </Button>
            </div>

            <div className="text-center">
              <Button
                variant="ghost"
                onClick={handleGuestContinue}
                disabled={isLoading}
                className="font-normal text-muted-foreground hover:text-foreground"
              >
                <Hand className="h-4 w-4 mr-2" />
                Continue as guest
              </Button>
            </div>
          </div>
        )}

        {step === 'forgot-password' && (
          <div className="space-y-6">
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email" className="text-sm font-medium">
                  Email Address
                </Label>
                <Input
                  id="reset-email"
                  ref={resetEmailRef}
                  type="email"
                  placeholder="Enter your email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className={errors.email ? 'border-destructive focus:border-destructive' : ''}
                  disabled={isLoading}
                  aria-describedby={errors.email ? 'reset-email-error' : undefined}
                  autoComplete="email"
                />
                {errors.email && (
                  <p id="reset-email-error" className="text-sm text-destructive" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep('auth')}
                  disabled={isLoading}
                  className="flex-1 font-medium"
                >
                  <CircleX className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 font-medium"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Sending...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4" />
                      Send Reset Link
                    </div>
                  )}
                </Button>
              </div>
            </form>
          </div>
        )}

        {step === 'success' && (
          <div className="space-y-6 text-center">
            <div className="space-y-3">
              <div className="mx-auto w-12 h-12 bg-accent rounded-full flex items-center justify-center">
                <LockKeyhole className="h-6 w-6 text-accent-foreground" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display font-semibold text-lg">Account Created!</h3>
                <p className="text-muted-foreground">
                  Your account has been successfully created. Let's get started building your professional resume.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleStartWithTemplate}
                className="w-full font-medium"
              >
                <FilePenLine className="h-4 w-4 mr-2" />
                Start with a Template
              </Button>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="w-full font-medium"
              >
                I'll do this later
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}