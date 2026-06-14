
"use client";

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Download, Gift, Share2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';

// Define the interface for the stored prompt event
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: Array<string>;
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed',
    platform: string
  }>;
  prompt(): Promise<void>;
}

export default function ShareAndInstallPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) {
        toast({
            title: "How to Install Web App",
            description: "To install the app, open your browser's menu (the three dots) and look for 'Install App' or 'Add to Home Screen'.",
            duration: 5000,
        });
        return;
    };
    
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    
    if (outcome === 'accepted') {
        toast({ title: "App Installed!", description: "Thank you for installing our app."});
    }
  };

  const handleShareClick = async () => {
    const shareUrl = window.location.origin;
    const shareText = `Check out EarnByApps! Complete simple tasks and earn real rewards. Join me here: ${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'EarnByApps',
          text: shareText,
          url: shareUrl,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback for browsers that do not support navigator.share
      navigator.clipboard.writeText(shareText);
      toast({
          title: "Link Copied!",
          description: "The share link has been copied to your clipboard."
      })
    }
  };

  const shareSteps = [
      "Click the 'Share App' button below.",
      "Share the link with your friends on WhatsApp, social media, or anywhere you like!",
      "When your friend signs up and completes a task, you'll get a referral bonus!",
      "The reward will be added to your wallet automatically."
  ];

  return (
    <div className="flex flex-col h-full py-4 space-y-4">
        <Card className="shadow-md rounded-lg w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Download className="w-6 h-6 text-primary" />
                    Install Our App
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <p className="text-muted-foreground text-sm">
                    For the best experience, install our app on your device. You'll get faster access and a more streamlined interface.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Button size="lg" className="w-full shadow-lg" onClick={handleInstallClick}>
                        <Download className="mr-2 h-5 w-5" />
                        Install Web App
                    </Button>
                     <a href="https://play.google.com/store/apps/details?id=com.yourapp.id" target="_blank" rel="noopener noreferrer">
                        <Button size="lg" variant="outline" className="w-full shadow-lg">
                           <Download className="mr-2 h-5 w-5" />
                            Install Android App
                        </Button>
                    </a>
                </div>
            </CardContent>
        </Card>
        
        <Card className="shadow-md rounded-lg w-full overflow-hidden">
          <div className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                 <div className="w-[70px] h-[70px] rounded-xl bg-primary/10 flex items-center justify-center">
                    <Gift className="w-10 h-10 text-primary" />
                </div>
                  <div>
                    <h2 className="font-bold text-2xl">Share & Earn</h2>
                    <p className="text-accent font-semibold text-xl mt-1">Earn ₹5 per Referral</p>
                  </div>
              </div>
              <p className="text-muted-foreground text-sm">Share this app with your friends and earn a reward for every friend who joins and completes their first task.</p>
            </div>

            <Separator />
            
            <div>
              <h3 className="text-lg font-semibold mb-4">How it Works:</h3>
              <ul className="space-y-4">
                  {shareSteps.map((step, index) => (
                      <li key={index} className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-accent mt-0.5 shrink-0" />
                          <span className="text-foreground text-sm">{step}</span>
                      </li>
                  ))}
              </ul>
            </div>
            
            <Separator />

            {user ? (
                <Button size="lg" className="w-full shadow-lg" onClick={handleShareClick}>
                    <Share2 className="mr-2 h-5 w-5" />
                    Share App &amp; Earn
                </Button>
            ) : (
                <Button size="lg" className="w-full shadow-lg" onClick={() => router.push('/profile?redirect_to=/share')}>
                    Login to Share
                </Button>
            )}
          </div>
        </Card>
    </div>
  );
}
