
"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Gift, Clock, Lock, PartyPopper, LucideIcon, Zap, Flame } from "lucide-react";
import { Task, Banner } from "@/lib/types";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { collection, getDocs, query, orderBy, limit, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import TaskCardSkeleton from "@/components/task-card-skeleton";
import { Badge } from "@/components/ui/badge";
import SocialButtons from "@/components/SocialButtons";
import DummyTaskCard from "@/components/dummy-task-card";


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
        banner: 'https://placehold.co/600x400.png',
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
        banner: 'https://placehold.co/600x400.png',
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
        banner: 'https://placehold.co/600x400.png',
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
        banner: 'https://placehold.co/600x400.png',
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
        banner: 'https://placehold.co/600x400.png',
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
        banner: 'https://placehold.co/600x400.png',
    }
];

const sampleBanners: Omit<Banner, 'createdAt'>[] = [
    {
        id: 'sample-banner-1',
        title: 'Refer & Earn Big!',
        imageUrl: 'https://placehold.co/600x300/3F51B5/FFFFFF?text=Refer+%26+Earn',
        link: '/share'
    },
    {
        id: 'sample-banner-2',
        title: 'Complete High-Paying Tasks',
        imageUrl: 'https://placehold.co/600x300/4CAF50/FFFFFF?text=High+Paying+Tasks',
        link: '/?filter=high-paying'
    },
     {
        id: 'sample-banner-3',
        title: 'Instant Payouts Available',
        imageUrl: 'https://placehold.co/600x300/F44336/FFFFFF?text=Instant+Payouts',
        link: '/?filter=instant'
    }
];

const fallbackDummyRewards = [25, 10, 50, 8, 18, 30, 12, 40, 5, 22, 60, 15, 35, 9, 28, 75, 11, 45, 7, 19];
const dummyIcons: LucideIcon[] = [Gift, Lock, PartyPopper];

const BannerItem = ({ banner }: { banner: Banner }) => {
    const content = (
        <Card className="overflow-hidden">
            <div className="relative w-full h-32">
                <Image
                    src={banner.imageUrl}
                    alt={banner.title}
                    layout="fill"
                    objectFit="cover"
                    className="rounded-t-lg"
                    data-ai-hint="promotional banner"
                />
            </div>
        </Card>
    );

    if (banner.link) {
        return <Link href={banner.link}>{content}</Link>;
    }

    return content;
}


export default function HomePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [dummyTasksData, setDummyTasksData] = useState<{reward: number}[]>([]);
  const [loading, setLoading] = useState(true);
  const plugin = useRef(
      Autoplay({ delay: 2000, stopOnInteraction: true })
    );

  useEffect(() => {
    const fetchData = async () => {
        setLoading(true);
        try {
            const tasksCollection = collection(db, "tasks");
            const bannersCollection = collection(db, "banners");
            const settingsDocRef = doc(db, 'settings', 'dummyTasks');


            const tasksQuery = query(tasksCollection, orderBy("createdAt", "desc"));
            const bannersQuery = query(bannersCollection, orderBy("createdAt", "desc"));

            const [tasksSnapshot, bannersSnapshot, settingsDoc] = await Promise.all([
              getDocs(tasksQuery),
              getDocs(bannersQuery),
              getDoc(settingsDocRef)
            ]);
            
            const tasksList = tasksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
            setTasks([...tasksList, ...sampleTasks]);

            const bannersList = bannersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Banner));
            if (bannersList.length > 0) {
              setBanners(bannersList);
            } else {
              setBanners(sampleBanners as Banner[]);
            }

            if (settingsDoc.exists()) {
                const settings = settingsDoc.data();
                const count = settings.count || 0;
                const rewards = settings.rewards || [];
                const dummyData = Array.from({ length: count }, (_, i) => ({
                    reward: rewards[i] || fallbackDummyRewards[i % fallbackDummyRewards.length]
                }));
                setDummyTasksData(dummyData);
            } else {
                const dummyData = fallbackDummyRewards.map(reward => ({ reward }));
                setDummyTasksData(dummyData);
            }

        } catch (error) {
            console.error("Error fetching data: ", error);
            // Even if Firestore fails, load sample data
            setTasks(sampleTasks);
            setBanners(sampleBanners as Banner[]);
            const dummyData = fallbackDummyRewards.map(reward => ({ reward }));
            setDummyTasksData(dummyData);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, []);

  const sortedTasks = useMemo(() => {
    return tasks
        .filter(task => {
            if (!task.isLimitedTime || !task.offerEndDate) return true;
            return new Date(task.offerEndDate as string) > new Date();
        })
        .sort((a, b) => {
            const aLimited = a.isLimitedTime ? 1 : 0;
            const bLimited = b.isLimitedTime ? 1 : 0;
            return bLimited - aLimited;
        });
  }, [tasks]);


  return (
    <div className="pt-4 space-y-4">
      <Carousel
        plugins={[plugin.current]}
        className="w-full md:hidden"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
      >
        <CarouselContent>
          {banners.map((banner, index) => (
            <CarouselItem key={index}>
              <BannerItem banner={banner} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden md:flex" />
        <CarouselNext className="hidden md:flex" />
      </Carousel>

      <div className="space-y-4 pt-4">
        <h2 className="text-xl font-bold text-foreground">All Offers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
            Array.from({ length: 6 }).map((_, index) => (
                <TaskCardSkeleton key={index} />
            ))
        ) : (
            <>
                {sortedTasks.map((task, index) => (
                    <Link href={`/tasks/${task.id}`} key={task.id} className="block h-full">
                    <Card className="relative shadow-md rounded-lg overflow-hidden transition-transform hover:scale-[1.02] active:scale-[0.98] h-full flex flex-col">
                        <div className="absolute top-0 left-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-br-lg shadow-md z-10">
                            Offer {index + 1}
                        </div>
                        <div className="absolute top-0 right-0 flex flex-col items-end z-10">
                            {task.isHighPaying && (
                                <div className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg shadow-md flex items-center gap-1">
                                    <Flame className="w-3 h-3" /> High Paying
                                </div>
                            )}
                            {task.isInstant && (
                                <div className="bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg shadow-md flex items-center gap-1 mt-0.5">
                                    <Zap className="w-3 h-3" /> Instant Paying
                                </div>
                            )}
                            {task.isLimitedTime && (
                                <div className="bg-destructive text-destructive-foreground text-xs font-bold px-3 py-1 rounded-bl-lg shadow-md flex items-center gap-1 mt-0.5">
                                    <Clock className="w-3 h-3" /> Limited Time Offer
                                </div>
                            )}
                        </div>

                        <CardContent className="p-4 pt-8 flex flex-col gap-4 flex-grow">
                            <div className="flex items-center gap-4">
                                <div className="flex-shrink-0">
                                    {task.icon ? (
                                        <Image 
                                            src={task.icon} 
                                            alt={`${task.name} icon`} 
                                            width={50} 
                                            height={50} 
                                            className="rounded-lg"
                                            data-ai-hint={task.hint} 
                                        />
                                    ) : (
                                        <div className="w-[50px] h-[50px] rounded-lg bg-secondary flex items-center justify-center shrink-0">
                                            <Gift className="w-7 h-7 text-primary" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h2 className="font-bold text-lg truncate">{task.name}</h2>
                                    <p className="text-sm text-muted-foreground truncate">{task.cardDescription || task.description}</p>
                                </div>
                                 <div className="relative group overflow-hidden p-2 bg-secondary rounded-md">
                                    <p className="font-semibold text-accent text-lg transition-transform group-hover:scale-105">
                                      <span>₹ {task.reward}</span>
                                    </p>
                                     <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-black opacity-20 dark:hidden animate-shine" />
                                     <div className="absolute top-0 -inset-full h-full w-1/2 z-5 hidden transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-40 dark:block animate-shine" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    </Link>
                ))}
                 {dummyTasksData.map((dummy, index) => {
                    const IconComponent = dummyIcons[index % dummyIcons.length];
                    return (
                        <DummyTaskCard
                            key={`dummy-${index}`}
                            reward={dummy.reward}
                            offerNumber={sortedTasks.length + index + 1}
                            icon={IconComponent}
                        />
                    );
                 })}
            </>
        )}
        </div>
      </div>
        <div className="pt-6">
            <SocialButtons />
        </div>
    </div>
  );
}

    