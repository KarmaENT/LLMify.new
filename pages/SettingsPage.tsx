import React, { useState } from 'react';
import type { UserProfile } from '../types.ts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card.tsx';
import { Label } from '../components/ui/Label.tsx';
import { Input } from '../components/ui/Input.tsx';
import { Button } from '../components/ui/Button.tsx';

interface SettingsPageProps {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ userProfile, setUserProfile }) => {
  const [localProfile, setLocalProfile] = useState(userProfile);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setUserProfile(localProfile);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fadeInUp">
      <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-muted-foreground mt-1">Manage your account and profile settings.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>This information will be displayed on your profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input 
              id="name" 
              value={localProfile.name}
              onChange={(e) => setLocalProfile({...localProfile, name: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email"
              value={localProfile.email}
              onChange={(e) => setLocalProfile({...localProfile, email: e.target.value})}
            />
          </div>
           <div className="space-y-2">
            <Label htmlFor="company">Company Name</Label>
            <Input 
              id="company" 
              value={localProfile.companyName}
              onChange={(e) => setLocalProfile({...localProfile, companyName: e.target.value})}
            />
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Change your password here. For security, you'll need your old password.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password">Current Password</Label>
            <Input id="current-password" type="password" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <Input id="new-password" type="password" />
          </div>
           <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <Input id="confirm-password" type="password" />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="min-w-[120px]">
            {isSaved ? 'Saved!' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};

export default SettingsPage;