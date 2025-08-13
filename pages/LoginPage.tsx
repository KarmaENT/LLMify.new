
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card.tsx';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs.tsx';
import { Label } from '../components/ui/Label.tsx';
import { Input } from '../components/ui/Input.tsx';
import { Button } from '../components/ui/Button.tsx';

interface LoginPageProps {
  onLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="w-full max-w-md mx-4 animate-fadeInUp">
            <div className="flex items-center justify-center mb-8">
                <h1 className="text-4xl font-bold text-foreground">
                    LLM<span className="text-primary">ify</span>
                </h1>
            </div>
            <Tabs defaultValue="signin" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="signin">Sign In</TabsTrigger>
                    <TabsTrigger value="signup">Sign Up</TabsTrigger>
                </TabsList>
                <TabsContent value="signin">
                    <Card>
                        <CardHeader>
                            <CardTitle>Sign In</CardTitle>
                            <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email-signin">Email</Label>
                                <Input id="email-signin" type="email" placeholder="name@company.com" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password-signin">Password</Label>
                                <Input id="password-signin" type="password" />
                            </div>
                            <Button onClick={onLogin} className="w-full">Sign In</Button>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="signup">
                    <Card>
                        <CardHeader>
                            <CardTitle>Sign Up</CardTitle>
                            <CardDescription>Create an account to start optimizing your brand.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name-signup">Full Name</Label>
                                <Input id="name-signup" placeholder="Aria Collins" />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="email-signup">Email</Label>
                                <Input id="email-signup" type="email" placeholder="name@company.com" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password-signup">Password</Label>
                                <Input id="password-signup" type="password" />
                            </div>
                            <Button onClick={onLogin} className="w-full">Create Account</Button>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    </div>
  );
};

export default LoginPage;