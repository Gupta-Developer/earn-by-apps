
"use client";

import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type DummyTaskCardProps = {
    reward: number;
    offerNumber: number;
    icon: LucideIcon;
}

export default function DummyTaskCard({ reward, offerNumber, icon: Icon }: DummyTaskCardProps) {
  return (
    <div className="block h-full">
        <Card className="relative shadow-md rounded-lg overflow-hidden h-full flex flex-col cursor-not-allowed">
            <div className="absolute top-0 left-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-br-lg shadow-md z-10">
                Offer {offerNumber}
            </div>
            <CardContent className="p-4 pt-8 flex flex-col gap-4 flex-grow">
                <div className="flex items-center gap-4">
                    <div className="w-[50px] h-[50px] rounded-lg bg-secondary flex items-center justify-center shrink-0">
                        <Icon className="w-7 h-7 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                    <div className="relative group overflow-hidden p-2 bg-secondary rounded-md">
                        <p className="font-semibold text-accent text-lg transition-transform group-hover:scale-105">
                            <span>₹ {reward}</span>
                        </p>
                        <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-black opacity-20 dark:hidden animate-shine" />
                        <div className="absolute top-0 -inset-full h-full w-1/2 z-5 hidden transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-40 dark:block animate-shine" />
                    </div>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
