
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '../contexts/AuthContext';
import { Shield, User, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent, role: 'trainer' | 'intern') => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Persist selected role for the session so dashboards route correctly
      localStorage.setItem('selectedRole', role);
      await login(email, password);
      navigate(role === 'trainer' ? '/trainer' : '/intern', { replace: true });
    } catch (err) {
      setError('Failed to log in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
            <Shield className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Secure Exam Platform</h1>
          <p className="text-muted-foreground mt-2">Professional online examination system</p>
        </div>

        <Card className="card-elevated">
          <CardHeader className="text-center">
            <CardTitle>Sign In</CardTitle>
            <CardDescription>
              Choose your role and enter your credentials
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="intern" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="intern" className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  Intern
                </TabsTrigger>
                <TabsTrigger value="trainer" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Trainer
                </TabsTrigger>
              </TabsList>

              <TabsContent value="intern" className="space-y-4 mt-6">
                <form onSubmit={(e) => handleSubmit(e, 'intern')} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="intern-email">Email</Label>
                    <Input
                      id="intern-email"
                      type="email"
                      placeholder="your.email@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="focus-professional"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="intern-password">Password</Label>
                    <Input
                      id="intern-password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="focus-professional"
                    />
                  </div>
                  {error && (
                    <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                      {error}
                    </div>
                  )}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loading}
                  >
                    {loading ? 'Signing in...' : 'Sign in as Intern'}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="trainer" className="space-y-4 mt-6">
                <form onSubmit={(e) => handleSubmit(e, 'trainer')} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="trainer-email">Email</Label>
                    <Input
                      id="trainer-email"
                      type="email"
                      placeholder="trainer.email@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="focus-professional"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="trainer-password">Password</Label>
                    <Input
                      id="trainer-password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="focus-professional"
                    />
                  </div>
                  {error && (
                    <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                      {error}
                    </div>
                  )}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loading}
                  >
                    {loading ? 'Signing in...' : 'Sign in as Trainer'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginForm;
