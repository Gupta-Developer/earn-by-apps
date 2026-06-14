
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { db, storage } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";


export default function AddBannerPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isAdmin, loading } = useAuth();
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  const [banner, setBanner] = useState({
    title: "",
    link: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBanner(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setBannerFile(e.target.files[0]);
    }
  };
  
  const uploadFile = async (file: File, path: string): Promise<string> => {
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!banner.title) {
        toast({
            title: "Missing Fields",
            description: "Please fill out the title field.",
            variant: "destructive"
        });
        return;
    }

    setIsSubmitting(true);
    
    try {
        let imageUrl = "";
        if (bannerFile) {
            imageUrl = await uploadFile(bannerFile, `banners/${Date.now()}-${bannerFile.name}`);
        }
        
        const newBanner = {
            ...banner,
            imageUrl,
            createdAt: serverTimestamp()
        };

        await addDoc(collection(db, "banners"), newBanner);

        toast({
            title: "Banner Added!",
            description: `${banner.title} has been added successfully.`,
            className: "bg-accent text-accent-foreground border-accent"
        });
        router.push("/admin/banners");
    } catch (error) {
        console.error("Error adding banner:", error);
        toast({ title: "Error", description: "Could not add banner.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
        <div className="flex items-center justify-center h-full">
            <p>Loading...</p>
        </div>
    )
  }

  if (!isAdmin) {
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50 text-center p-4">
            <ShieldAlert className="w-16 h-16 text-destructive mb-4" />
            <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
            <p className="text-lg text-muted-foreground mt-2">Only administrators can access this page.</p>
        </div>
    );
  }

  return (
    <div className="p-4">
         <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Banners
        </Button>
        <Card className="shadow-lg rounded-lg max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Add a New Banner</CardTitle>
                <CardDescription>Fill in the details for the new banner to display it on the homepage.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="title">Banner Title</Label>
                        <Input id="title" name="title" placeholder="e.g. Special Holiday Offer" value={banner.title} onChange={handleChange} required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="link">Link URL (Optional)</Label>
                        <Input id="link" name="link" placeholder="e.g. /tasks/special-offer" value={banner.link} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bannerImage">Banner Image (Optional)</Label>
                        <Input id="bannerImage" name="bannerImage" type="file" accept="image/*" onChange={handleFileChange} />
                        {bannerFile && <p className="text-sm text-muted-foreground mt-2">Selected: {bannerFile.name}</p>}
                    </div>
                    <div className="flex justify-end pt-4">
                        <Button type="submit" size="lg" className="shadow-md" disabled={isSubmitting}>
                            {isSubmitting ? 'Adding Banner...' : 'Add Banner'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    </div>
  );
}
