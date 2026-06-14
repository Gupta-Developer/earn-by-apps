
"use client";

import { useParams, useRouter, usePathname } from 'next/navigation';
import { useEffect, useState, useMemo, useCallback, ChangeEvent } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Copy, Loader2, Gift, Upload, Clock, FileImage } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useAuth } from '@/hooks/use-auth';
import { Task, Transaction } from '@/lib/types';
import { db, storage } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, addDoc, serverTimestamp, Timestamp, limit, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const sampleTasks: Task[] = [
    {
        id: 'sample-rate-app',
        name: 'Rate our App on Play Store',
        reward: 15,
        cardDescription: 'Leave a 5-star rating on the Play Store!',
        description: 'Leave a 5-star rating on the Google Play Store and help us grow!',
        steps: '1. Click the link to go to the Play Store.\n2. Give a 5-star rating.\n3. Take a screenshot of your confirmed rating.\n4. Upload the screenshot here.',
        link: 'https://play.google.com/store/apps/details?id=com.example.app', // Replace with a real link
        isInstant: false,
        isHighPaying: false,
        isLimitedTime: true,
        offerEndDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        verificationType: 'screenshot',
        hint: 'star rating',
        icon: 'https://placehold.co/100x100.png',
        copyPasteComment: 'This is a great app! Very useful and easy to use.',
    },
    {
        id: 'sample-maps-review',
        name: 'Review us on Google Maps',
        reward: 20,
        cardDescription: 'Write a positive review on Google Maps.',
        description: 'Write a positive review about your experience at our partner location.',
        steps: '1. Open the location on Google Maps.\n2. Write a helpful and positive review.\n3. Take a screenshot of your posted review.\n4. Upload it here for verification.',
        link: 'https://maps.google.com', // Replace with a real link
        isInstant: false,
        isHighPaying: true,
        verificationType: 'screenshot',
        hint: 'map location',
        icon: 'https://placehold.co/100x100.png',
    },
    {
        id: 'sample-youtube-subscribe',
        name: 'Subscribe to YouTube Channel',
        reward: 10,
        cardDescription: 'Subscribe to our official YouTube channel.',
        description: 'Subscribe to our official YouTube channel and upload a screenshot.',
        steps: '1. Click the link to go to our YouTube Channel.\n2. Click the "Subscribe" button.\n3. Take a screenshot showing you are subscribed.\n4. Upload the screenshot here.',
        link: 'https://youtube.com', // Replace with a real link
        isInstant: false,
        isHighPaying: false,
        verificationType: 'screenshot',
        hint: 'youtube logo',
        icon: 'https://placehold.co/100x100.png',
    },
    {
        id: 'sample-instagram-follow',
        name: 'Follow us on Instagram',
        reward: 8,
        cardDescription: 'Follow our official Instagram page.',
        description: 'Follow our official Instagram page for the latest updates.',
        steps: '1. Open our Instagram page.\n2. Click the "Follow" button.\n3. Take a screenshot proving you have followed.\n4. Upload it here.',
        link: 'https://instagram.com', // Replace with a real link
        isInstant: false,
        isHighPaying: false,
        verificationType: 'screenshot',
        hint: 'instagram logo',
        icon: 'https://placehold.co/100x100.png',
    },
    {
        id: 'sample-newsletter-signup',
        name: 'Sign up for Newsletter',
        reward: 12,
        cardDescription: "Sign up for a partner's newsletter.",
        description: "Sign up for our partner's weekly newsletter for exclusive deals.",
        steps: "1. Click the link to go to the newsletter page.\n2. Enter your email and subscribe.\n3. Take a screenshot of the confirmation message.\n4. Upload it here.",
        link: '#', // Replace with a real link
        isInstant: false,
        isHighPaying: false,
        verificationType: 'screenshot',
        hint: 'email newsletter',
        icon: 'https://placehold.co/100x100.png',
    },
    {
        id: 'sample-watch-video',
        name: 'Watch a Video Ad',
        reward: 5,
        cardDescription: 'Watch a short video to earn.',
        description: 'Watch a short promotional video to earn a quick reward.',
        steps: "1. Click the link to watch the video.\n2. Watch the entire video.\n3. Take a screenshot of the video's end screen.\n4. Upload it for verification.",
        link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Replace with a real ad link
        isInstant: true,
        isHighPaying: false,
        verificationType: 'screenshot',
        hint: 'video play button',
        icon: 'https://placehold.co/100x100.png',
    }
];

const CountdownTimer = ({ expiryDate }: { expiryDate: string | Timestamp }) => {
    const calculateTimeLeft = () => {
        let difference;
        if (typeof expiryDate === 'string') {
            difference = +new Date(expiryDate) - +new Date();
        } else if (expiryDate instanceof Timestamp) {
            difference = expiryDate.toMillis() - Date.now();
        } else {
             return { days: 0, hours: 0, minutes: 0, seconds: 0 };
        }

        let timeLeft = {
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0
        };

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60)
            };
        }

        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setTimeout(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearTimeout(timer);
    });

    const timerComponents = Object.entries(timeLeft).map(([interval, value]) => {
        if (value === 0 && interval !== 'seconds' && timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0) return null;
        if (value === 0 && (interval === 'days' || (interval === 'hours' && timeLeft.days === 0))) return null;

        return (
            <div key={interval} className="flex flex-col items-center">
                <span className="font-bold text-lg">{String(value).padStart(2, '0')}</span>
                <span className="text-xs capitalize">{interval}</span>
            </div>
        );
    });
    
    const isExpired = !Object.values(timeLeft).some(val => val > 0);

    return (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive p-3 rounded-lg flex items-center justify-center gap-4">
            <Clock className="w-6 h-6 animate-pulse" />
            {isExpired ? (
                <span className="font-semibold text-center">Offer has expired!</span>
            ) : (
                 <div className="flex gap-3">{timerComponents}</div>
            )}
        </div>
    );
};


export default function TaskDetailPage() {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const { toast } = useToast();
  const { user, appUser } = useAuth();
  const taskId = params.id as string;
  
  const [task, setTask] = useState<Task | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);

  const [isStarting, setIsStarting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [screenshotFiles, setScreenshotFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createTransaction = useCallback(async (taskToStart: Task, userId: string) => {
    if (!taskToStart) return null;

    try {
        const newTransactionData: Omit<Transaction, 'id'> = {
            userId: userId,
            taskId: taskToStart.id,
            title: taskToStart.name,
            amount: taskToStart.reward,
            status: 'Started & Ongoing',
            date: serverTimestamp(),
        };

        const docRef = await addDoc(collection(db, 'transactions'), newTransactionData);
        const newTransaction = { ...newTransactionData, id: docRef.id, date: new Date() } as Transaction;
        setTransaction(newTransaction);
        
        return newTransaction;
    } catch (error) {
        console.error("Error creating transaction:", error);
        toast({ title: "Error", description: "Could not start the task.", variant: "destructive" });
        return null;
    }
  }, [toast]);

  const fetchTaskAndTransaction = useCallback(async () => {
    if (!taskId) return;
    setIsLoading(true);

    try {
        let currentTask: Task | null = null;
        const sampleTask = sampleTasks.find(t => t.id === taskId);
        if (sampleTask) {
            currentTask = sampleTask;
            setTask(sampleTask);
        } else {
            const taskDocRef = doc(db, 'tasks', taskId);
            const taskDoc = await getDoc(taskDocRef);

            if (taskDoc.exists()) {
                currentTask = { id: taskDoc.id, ...taskDoc.data() } as Task;
                setTask(currentTask);
            } else {
                console.error("No such task!");
                toast({ title: "Task not found", variant: "destructive" });
                setIsLoading(false);
                return;
            }
        }

        if (user) {
            const transactionsRef = collection(db, 'transactions');
            const q = query(
                transactionsRef,
                where('userId', '==', user.uid),
                where('taskId', '==', taskId),
                limit(1)
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const txDoc = querySnapshot.docs[0];
                const txData = txDoc.data();
                setTransaction({
                    id: txDoc.id,
                    ...txData,
                    date: txData.date instanceof Timestamp ? txData.date.toDate() : new Date(txData.date)
                } as Transaction);
            } else {
                 setTransaction(null);
            }
        }
    } catch (error) {
        console.error("Error fetching data:", error);
        toast({ title: "Error fetching task details", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }, [taskId, user, toast]);

  useEffect(() => {
    fetchTaskAndTransaction();
  }, [fetchTaskAndTransaction]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setScreenshotFiles(Array.from(e.target.files));
    }
  };
  
  const handleScreenshotSubmit = async () => {
    if (screenshotFiles.length === 0) {
        toast({ title: "No files selected", description: "Please upload at least one screenshot.", variant: "destructive"});
        return;
    }
    
     if (!user || !task) {
        router.push(`/profile?redirect_to=${pathname}`);
        return;
    }
    
    setIsSubmitting(true);
    let currentTransaction = transaction;

    try {
        if (!currentTransaction) {
            currentTransaction = await createTransaction(task, user.uid);
        }
        
        if (!currentTransaction || !currentTransaction.id) {
             toast({ title: "Submission Failed", description: "Could not initialize task. Please try again.", variant: "destructive"});
             setIsSubmitting(false);
             return;
        }

        const uploadPromises = screenshotFiles.map(file => {
            const storageRef = ref(storage, `screenshots/${currentTransaction!.id}/${Date.now()}-${file.name}`);
            return uploadBytes(storageRef, file).then(snapshot => getDownloadURL(snapshot.ref));
        });

        const downloadURLs = await Promise.all(uploadPromises);

        const transactionDocRef = doc(db, 'transactions', currentTransaction.id);
        await updateDoc(transactionDocRef, {
            screenshotURLs: downloadURLs,
            status: 'Pending Review'
        });
        
        setTransaction(prev => prev ? ({...prev, screenshotURLs: downloadURLs, status: 'Pending Review'}) : null);

        toast({
            title: "Screenshots Submitted!",
            description: "Your submission is now pending review."
        });

    } catch (error) {
        console.error("Error submitting screenshots:", error);
        toast({ title: "Submission Failed", description: "There was an error submitting your screenshots.", variant: "destructive"});
    } finally {
        setIsSubmitting(false);
    }
  };


  if (isLoading && !task) {
    return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <h2 className="text-xl font-semibold">Loading Task...</h2>
            <p className="text-muted-foreground mt-2">Just a moment.</p>
        </div>
    );
  }

  if (!task) {
    return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <h2 className="text-xl font-semibold">Task Not Found</h2>
            <p className="text-muted-foreground mt-2">This task may have been removed.</p>
        </div>
    );
  }

  const referralCode = `EBA${task.id.substring(0,5).toUpperCase()}WIN`;
  const isOfferExpired = task.isLimitedTime && task.offerEndDate && new Date(task.offerEndDate as string) < new Date();
  const isTaskPaidOrApproved = transaction?.status === 'Paid' || transaction?.status === 'Approved';

  const handleCopyCode = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    toast({
      title: "Copied!",
      description: "Text copied to clipboard.",
    });
  };

  const openTaskLink = (taskLink: string) => {
    let url = taskLink;
    if (!/^https?:\/\//i.test(url)) {
        url = 'https://' + url;
    }
    window.open(url, '_blank');
  }

  const handleStartTask = async () => {
    if (!user || !task || isStarting || isTaskPaidOrApproved) return;
    
    setIsStarting(true);
    
    if (!appUser || !appUser.phone || !appUser.upiId) {
        toast({
            title: "Profile Incomplete",
            description: "Please complete your profile with phone and UPI ID before starting a task.",
            variant: "destructive"
        });
        router.push(`/profile?redirect_to=${pathname}`);
        setIsStarting(false);
        return;
    }
    
    try {
      // If transaction doesn't exist, create it.
      if (!transaction) {
          const newTransaction = await createTransaction(task, user.uid);
          if (newTransaction) {
              toast({
                  title: "Task Started!",
                  description: `"${task.name}" is now ongoing.`,
              });
          }
      }
      
      // Always open the link.
      if (task.link) {
          openTaskLink(task.link);
      }
    } catch (error) {
         // Error is handled inside createTransaction
    } finally {
        setIsStarting(false);
    }
  };

  const stepsArray = typeof task.steps === 'string' ? task.steps.split('\n').filter(s => s.trim() !== '') : [];
  
  const getButtonContent = () => {
      if (isLoading || isStarting) {
          return <> <Loader2 className="mr-2 animate-spin" /> Loading...</>;
      }
      if (isOfferExpired) {
          return "Offer Expired";
      }
      if (!user) {
          return "Login to Start Task";
      }
      if (isTaskPaidOrApproved) {
          return `Task ${transaction?.status}`;
      }
      return `Start Task & Earn ₹${task.reward}`;
  }

  const handleButtonClick = () => {
    if (isOfferExpired || isTaskPaidOrApproved) return;
    
    if (!user) {
      router.push(`/profile?redirect_to=${pathname}`);
      return;
    }
    
    handleStartTask();
  };

  return (
    <div className="flex flex-col h-full">
      <main className="flex-grow py-4 space-y-4">
        <Card className="shadow-md rounded-lg w-full overflow-hidden">
          <div className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                 {task.icon ? (
                    <Image 
                        src={task.icon} 
                        alt={`${task.name} icon`} 
                        width={70} 
                        height={70} 
                        className="rounded-xl"
                        data-ai-hint={task.hint} 
                    />
                  ) : (
                    <div className="w-[70px] h-[70px] rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Gift className="w-10 h-10 text-primary" />
                    </div>
                  )}
                  <div>
                    <h2 className="font-bold text-2xl">{task.name}</h2>
                    <p className="text-accent font-semibold text-xl mt-1">Earn ₹{task.reward}</p>
                  </div>
              </div>
              <p className="text-muted-foreground text-sm">{task.description}</p>
            </div>

            {task.isLimitedTime && task.offerEndDate && (
                <CountdownTimer expiryDate={task.offerEndDate} />
            )}


            <Separator />
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Steps to Follow:</h3>
              <ul className="space-y-4">
                  {stepsArray.map((step, index) => (
                      <li key={index} className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-accent mt-0.5 shrink-0" />
                          <span className="text-foreground text-sm">{step}</span>
                      </li>
                  ))}
              </ul>
            </div>
            
            <Separator />

            {task.copyPasteComment && (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Copy this Comment</h3>
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50 border border-dashed">
                        <p className="font-mono text-sm text-foreground flex-grow">{task.copyPasteComment}</p>
                        <Button variant="ghost" size="sm" onClick={() => handleCopyCode(task.copyPasteComment!)}>
                            <Copy className="h-4 w-4 mr-2"/>
                            Copy
                        </Button>
                    </div>
                </div>
            )}
            
            {(task.verificationType === 'screenshot' && task.copyPasteComment) && <Separator />}


            {task.verificationType === 'automatic' && (
              <>
                <div>
                    <h3 className="text-lg font-semibold mb-2">Your Special Referral Code</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                        Using this code helps us track your task completion and ensures you get your reward faster. Make sure to use it when prompted in the app!
                    </p>
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50 border border-dashed">
                        <span className="font-mono text-lg text-accent flex-grow tracking-widest">{referralCode}</span>
                        <Button variant="ghost" size="sm" onClick={() => handleCopyCode(referralCode)}>
                            <Copy className="h-4 w-4 mr-2"/>
                            Copy
                        </Button>
                    </div>
                </div>
                <Separator />
              </>
            )}
            
            <Button 
                size="lg" 
                className="w-full shadow-lg" 
                onClick={handleButtonClick}
                disabled={isTaskPaidOrApproved || isStarting || isLoading || isOfferExpired}
            >
                {getButtonContent()}
            </Button>
          </div>
        </Card>
        
         {task.verificationType === 'screenshot' && (
            <Card>
                <CardContent className="p-6 space-y-4">
                    <h3 className="text-lg font-semibold">Submit for Review</h3>
                    {!user ? (
                        <div className="text-center p-4 bg-secondary/50 rounded-lg">
                           <p className="text-muted-foreground text-sm mb-3">You need to be logged in to submit a screenshot.</p>
                            <Button onClick={() => router.push(`/profile?redirect_to=${pathname}`)}>Login to Continue</Button>
                        </div>
                    ) : transaction?.screenshotURLs && transaction.screenshotURLs.length > 0 ? (
                        <div>
                            <p className="text-muted-foreground text-sm mb-2">You have already submitted screenshot(s) for this task. It is currently <span className="font-semibold text-accent">{transaction.status}</span>.</p>
                             <div className="flex items-center justify-between">
                                <p className="text-sm">You can re-submit if needed.</p>
                                <Button onClick={() => router.push('/wallet')} variant="link">View in Wallet</Button>
                             </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                                {transaction.screenshotURLs.map((url, index) => (
                                    <a key={index} href={url} target="_blank" rel="noopener noreferrer">
                                        <Image src={url} alt={`Submitted screenshot ${index + 1}`} width={200} height={200} className="rounded-md border aspect-square object-cover" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                         <p className="text-muted-foreground text-sm">Upload screenshot(s) to prove you have completed the task. Once submitted, our team will review it.</p>
                         <div className="space-y-2">
                             <Label htmlFor="screenshot">Screenshot Upload</Label>
                             <Input id="screenshot" type="file" accept="image/*" onChange={handleFileChange} multiple />
                             {screenshotFiles.length > 0 && 
                                <div className="text-xs text-muted-foreground pt-2 space-y-1">
                                    <p className="font-medium">Selected files:</p>
                                    <ul className="list-disc pl-4">
                                        {screenshotFiles.map(file => <li key={file.name}>{file.name}</li>)}
                                    </ul>
                                </div>
                             }
                         </div>
                          <Button onClick={handleScreenshotSubmit} disabled={isSubmitting || screenshotFiles.length === 0} className="w-full">
                                {isSubmitting ? <Loader2 className="animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                                {isSubmitting ? "Submitting..." : "Submit for Review"}
                          </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        )}

        {task.youtubeLink && (
            <Card className="shadow-md rounded-lg w-full overflow-hidden">
                <CardContent className="p-0">
                    <div className="aspect-video">
                        <iframe 
                            width="100%" 
                            height="100%" 
                            src={task.youtubeLink} 
                            title="YouTube video player" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowFullScreen
                            className="border-0"
                            >
                        </iframe>
                    </div>
                </CardContent>
            </Card>
        )}

        {task.faqs && task.faqs.length > 0 && (
            <div className="space-y-4">
                <h2 className="text-xl font-bold px-1">Frequently Asked Questions</h2>
                <Accordion type="single" collapsible className="w-full space-y-2">
                    {task.faqs.map((faq, index) => (
                        <AccordionItem value={`item-${index}`} key={index} className="bg-secondary/50 rounded-lg px-4 border-b-0">
                            <AccordionTrigger className="text-left hover:no-underline">
                                {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground pt-0 pb-4">
                                {faq.answer}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
        )}
      </main>
    </div>
  );
}

    
