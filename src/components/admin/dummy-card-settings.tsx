
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";

export default function DummyCardSettings() {
    const [count, setCount] = useState(20);
    const [rewards, setRewards] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            const settingsDocRef = doc(db, 'settings', 'dummyTasks');
            const docSnap = await getDoc(settingsDocRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                setCount(data.count || 20);
                setRewards(data.rewards || []);
            } else {
                // Initialize with default values if document doesn't exist
                const defaultRewards = [25, 10, 50, 8, 18, 30, 12, 40, 5, 22, 60, 15, 35, 9, 28, 75, 11, 45, 7, 19];
                setRewards(defaultRewards);
                setCount(defaultRewards.length);
            }
            setIsLoading(false);
        };

        fetchSettings();
    }, []);

    useEffect(() => {
        if (rewards.length !== count) {
            const newRewards = Array.from({ length: count }, (_, i) => rewards[i] || 0);
            setRewards(newRewards);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [count]);

    const handleRewardChange = (index: number, value: string) => {
        const newRewards = [...rewards];
        newRewards[index] = Number(value);
        setRewards(newRewards);
    };

    const handleAddReward = () => {
        setCount(prev => prev + 1);
    };

    const handleRemoveReward = (index: number) => {
        const newRewards = [...rewards];
        newRewards.splice(index, 1);
        setRewards(newRewards);
        setCount(newRewards.length);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const settingsDocRef = doc(db, 'settings', 'dummyTasks');
            await setDoc(settingsDocRef, { count, rewards });
            toast({
                title: "Settings Saved",
                description: "Dummy card settings have been updated.",
            });
        } catch (error) {
            console.error("Error saving settings:", error);
            toast({ title: "Error", description: "Could not save settings.", variant: "destructive" });
        } finally {
            setIsSaving(false);
        }
    };
    
    if (isLoading) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Dummy Card Settings</CardTitle>
                    <CardDescription>Manage the placeholder cards shown on the homepage.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center py-8">
                     <Loader2 className="animate-spin" />
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Dummy Card Settings</CardTitle>
                <CardDescription>Manage the placeholder cards shown on the homepage.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="dummy-count">Number of Dummy Cards</Label>
                    <Input
                        id="dummy-count"
                        type="number"
                        value={count}
                        onChange={(e) => setCount(Math.max(0, parseInt(e.target.value, 10)))}
                        min="0"
                    />
                </div>

                <div className="space-y-4">
                    <Label>Reward Amounts for Dummy Cards</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {rewards.map((reward, index) => (
                            <div key={index} className="relative">
                                <Input
                                    type="number"
                                    value={reward}
                                    onChange={(e) => handleRewardChange(index, e.target.value)}
                                    placeholder={`Reward ${index + 1}`}
                                />
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-destructive"
                                    onClick={() => handleRemoveReward(index)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                    <Button variant="outline" onClick={handleAddReward} className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Reward Field
                    </Button>
                </div>
                
                <div className="flex justify-end">
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Settings
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
