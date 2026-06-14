
"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { db, storage } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Banner } from "@/lib/types";

export default function EditBannerPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isAdmin, loading } = useAuth();
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [banner, setBanner] = useState<Partial<Banner> | null>(null);

  useEffect(() => {
    const bannerId = params.id as string;
    if (bannerId) {
        const fetchBanner = async () => {
            const bannerDocRef = doc(db, 'banners', bannerId);
            const bannerDoc = await getDoc(bannerDocRef);
            if (bannerDoc.exists()) {
                setBanner({ id: bannerDoc.id, ...bannerDoc.data() });
            } else {
                 toast({ title: "Banner not found", variant: "destructive" });
                 router.push('/admin/banners');
            }
        };
        fetchBanner();
    }
  }, [params.id, router, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBanner(prev => prev ? ({ ...prev, [name]: value }) : null);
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
    
    if (!banner || !banner.id || !banner.title) {
        toast({
            title: "Missing Fields",
            description: "Please fill out the title field.",
            variant: "destructive"
        });
        return;
    }

    setIsSubmitting(true);
    
    try {
        let imageUrl = banner.imageUrl;
        if (bannerFile) {
            imageUrl = await uploadFile(bannerFile, `banners/${Date.now()}-${bannerFile.name}`);
        }
        
        const bannerDocRef = doc(db, 'banners', banner.id);
        const updatedData: Partial<Banner> = {
            title: banner.title,
            link: banner.link || "",
            imageUrl,
        };

        await updateDoc(bannerDocRef, updatedData);

        toast({
            title: "Banner Updated!",
            description: `${banner.title} has been updated successfully.`,
            className: "bg-accent text-accent-foreground border-accent"
        });
        router.push("/admin/banners");
    } catch (error) {
        console.error("Error updating banner:", error);
        toast({ title: "Error", description: "Could not update banner.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  if (loading || !banner) {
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
                <CardTitle>Edit Banner</CardTitle>
                <CardDescription>Update the details for the banner below.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="title">Banner Title</Label>
                        <Input id="title" name="title" placeholder="e.g. Special Holiday Offer" value={banner.title || ''} onChange={handleChange} required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="link">Link URL (Optional)</Label>
                        <Input id="link" name="link" placeholder="e.g. /tasks/special-offer" value={banner.link || ''} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bannerImage">Banner Image (Optional)</Label>
                        <Input id="bannerImage" name="bannerImage" type="file" accept="image/*" onChange={handleFileChange} />
                        <p className="text-sm text-muted-foreground mt-1">Current image: {banner.imageUrl ? 'Set' : 'None'}. Upload a new one to replace it.</p>
                    </div>
                    <div className="flex justify-end pt-4">
                        <Button type="submit" size="lg" className="shadow-md" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving Changes...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    </div>
  );
}
