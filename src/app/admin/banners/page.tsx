
"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, ShieldAlert, Trash2, Image as ImageIcon, Pencil } from "lucide-react";
import { Banner } from "@/lib/types";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, deleteDoc, orderBy, query } from "firebase/firestore";
import NextImage from "next/image";
import { Separator } from "@/components/ui/separator";

export default function BannerPage() {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [banners, setBanners] = useState<Banner[]>([]);
  
  const fetchData = useCallback(async () => {
    try {
        const bannersSnapshot = await getDocs(query(collection(db, "banners"), orderBy("createdAt", "desc")));
        const bannersList = bannersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Banner));
        setBanners(bannersList);
    } catch (error) {
        console.error("Error fetching data:", error);
        toast({ title: "Error", description: "Could not fetch banners.", variant: "destructive" });
    }
  }, [toast]);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin, fetchData]);

  const handleDeleteBanner = async (bannerId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, "banners", bannerId));
      toast({
          title: "Banner Deleted",
          description: "The banner has been removed.",
      });
      fetchData(); // Refresh data
    } catch (error) {
        console.error("Error deleting banner: ", error);
        toast({ title: "Error", description: "Could not delete the banner.", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50 text-center p-4">
        <ShieldAlert className="w-16 h-16 text-destructive mb-4" />
        <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Only administrators can access this page.
        </p>
        <Button onClick={() => router.push("/")} className="mt-4">
          Go to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20">
      <header className="flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-bold">Manage Banners</h1>
            <p className="text-muted-foreground text-sm">
              Add, view, and delete promotional banners.
            </p>
        </div>
        <div className="flex items-center gap-2">
            <Button asChild size="sm">
            <Link href="/admin/add-banner">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Banner
            </Link>
            </Button>
        </div>
      </header>
      
       <div className="flex flex-col gap-6">
         <Card>
          <CardHeader>
            <CardTitle>Current Banners</CardTitle>
            <CardDescription>
                {banners.length} banners are currently active.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Mobile View: Card List */}
            <div className="md:hidden space-y-4">
               {banners.map((banner) => (
                <Card key={banner.id}>
                    <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                            {banner.imageUrl ? (
                            <NextImage src={banner.imageUrl} alt={banner.title} width={80} height={45} className="rounded-md object-cover aspect-video shrink-0"/>
                            ) : (
                            <div className="w-[80px] h-[45px] bg-muted rounded-md flex items-center justify-center shrink-0">
                                <ImageIcon className="w-6 h-6 text-muted-foreground" />
                            </div>
                            )}
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-base truncate">{banner.title}</h3>
                                <p className="text-xs text-muted-foreground truncate">Link: {banner.link || 'N/A'}</p>
                            </div>
                        </div>
                        <Separator className="my-3" />
                        <div className="flex justify-end space-x-2">
                           <Button variant="ghost" size="sm" asChild>
                              <Link href={`/admin/edit-banner/${banner.id}`}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </Link>
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the banner.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteBanner(banner.id)}
                                    className="bg-destructive hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </CardContent>
                </Card>
              ))}
            </div>

            {/* Desktop View: Table */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Image</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Link</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {banners.map((banner) => (
                    <TableRow key={banner.id}>
                      <TableCell>
                        {banner.imageUrl ? (
                          <NextImage src={banner.imageUrl} alt={banner.title} width={100} height={50} className="rounded-md object-cover"/>
                        ) : (
                          <div className="w-[100px] h-[50px] bg-muted rounded-md flex items-center justify-center">
                            <ImageIcon className="w-6 h-6 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{banner.title}</TableCell>
                      <TableCell>{banner.link || 'N/A'}</TableCell>
                      <TableCell className="text-right space-x-2">
                         <Button variant="ghost" size="icon" asChild>
                          <Link href={`/admin/edit-banner/${banner.id}`}>
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit Banner</span>
                          </Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-destructive" />
                              <span className="sr-only">Delete Banner</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the banner.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteBanner(banner.id)}
                                className="bg-destructive hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
