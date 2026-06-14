
"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from 'date-fns';
import { Transaction, Task, TaskStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, orderBy, doc, getDoc, Timestamp } from "firebase/firestore";
import Link from "next/link";


const getBadgeClasses = (status: string): string => {
    switch (status) {
        case 'Paid':
            return 'bg-accent text-accent-foreground border-transparent';
        case 'Approved':
            return 'bg-blue-500 text-white border-transparent';
        case 'Pending Review':
             return 'bg-orange-500 text-white border-transparent';
        case 'Started & Ongoing':
            return 'bg-yellow-500 text-white border-transparent';
        case 'Rejected':
            return 'bg-destructive text-destructive-foreground border-transparent';
        default:
            return 'bg-gray-500 text-white border-transparent';
    }
}

const statusFaqs = [
    {
        status: "Paid",
        question: "What does 'Paid' mean?",
        answer: "The reward for this item has been successfully sent to the UPI ID registered in your profile. You can check your bank account to confirm the transaction."
    },
    {
        status: "Approved",
        question: "What does 'Approved' mean?",
        answer: "Congratulations! Your submission has been successfully verified. The reward amount has been approved and is now scheduled for payout in the next payment cycle."
    },
     {
        status: "Pending Review",
        question: "What does 'Pending Review' mean?",
        answer: "Your task submission or referral is being reviewed by our team. This process usually takes 24-48 hours."
    },
    {
        status: "Started & Ongoing",
        question: "What does 'Started & Ongoing' mean?",
        answer: "You have started the task. Follow the steps and submit any required proof to move to the next stage."
    },
    {
        status: "Rejected",
        question: "What does 'Rejected' mean?",
        answer: "Unfortunately, your submission did not meet the required criteria. Please contact our support for more details if needed."
    }
]

type EnrichedTransaction = Transaction & { task?: Task };

function WalletPageComponent() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<EnrichedTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    if (!user) {
        setTransactions([]);
        setLoading(false);
        return;
    };
    
    setLoading(true);
    try {
        const transactionsRef = collection(db, "transactions");
        // Simple query to get all transactions for the user
        const q = query(transactionsRef, where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        
        let transactionsList = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return { 
                id: doc.id, 
                ...data,
                // Ensure date is a JS Date object
                date: data.date instanceof Timestamp ? data.date.toDate() : new Date(data.date)
            } as Transaction;
        });

        // Enrich transactions with task data
        const enriched = await Promise.all(transactionsList.map(async (tx) => {
            let task;
            if (tx.taskId) {
                const taskDoc = await getDoc(doc(db, 'tasks', tx.taskId));
                if (taskDoc.exists()) {
                    task = { id: taskDoc.id, ...taskDoc.data() } as Task;
                }
            }
            return { ...tx, task };
        }));

        // Sort by 'Paid' status first, then by date
        enriched.sort((a, b) => {
            if (a.status === 'Paid' && b.status !== 'Paid') {
                return -1; // a comes first
            }
            if (a.status !== 'Paid' && b.status === 'Paid') {
                return 1; // b comes first
            }
            // For all other cases, sort by date descending
            return b.date.getTime() - a.date.getTime();
        });

        setTransactions(enriched);

    } catch (error) {
        console.error("Error fetching transactions: ", error);
    } finally {
        setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTransactions();
    
    // Re-fetch when the window gains focus to catch updates
    window.addEventListener('focus', fetchTransactions);
    return () => {
      window.removeEventListener('focus', fetchTransactions);
    };
  }, [fetchTransactions]);

  const totalEarnings = transactions
    .filter(t => t.status === 'Paid' || t.status === 'Approved')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="py-4 space-y-6">
      <div className="pt-4 space-y-6">
        <Card className="text-center shadow-lg rounded-lg">
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm">Total Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-accent">₹{totalEarnings.toFixed(2)}</p>
          </CardContent>
        </Card>
        
        <div>
          <h2 className="text-lg font-semibold mb-2 px-1">Earnings History</h2>
          <Card className="shadow-md rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Details</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-center">Support</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                    <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground h-24">
                           Loading transactions...
                        </TableCell>
                    </TableRow>
                ) : transactions.length > 0 ? transactions.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                          <div className="font-medium">{item.title}</div>
                          <div className="text-sm text-accent">₹{item.amount}</div>
                          <div className="text-xs text-muted-foreground">{item.date instanceof Date ? format(item.date, 'dd MMM, yyyy') : ''}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge className={getBadgeClasses(item.status)}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                        <div className="flex flex-col items-center justify-center space-y-2">
                            {item.screenshotURLs && item.screenshotURLs.length > 0 && (
                                <Button asChild variant="link" className="p-0 h-auto text-xs">
                                    <Link href={`/tasks/${item.taskId}`}>View Proof</Link>
                                </Button>
                        )}
                        <a href={`https://wa.me/918319250462?text=Hi, I have a question about my transaction: ${item.id}`} target="_blank" rel="noopener noreferrer" className="inline-block">
                            <svg
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="text-green-500 hover:opacity-80 transition-opacity"
                            >
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.893 3.786" />
                            </svg>
                          </a>
                        </div>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground h-24">
                      No transactions yet. Start a task to see it here!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </div>
        <div>
            <h2 className="text-lg font-semibold mb-2 px-1">Understanding Statuses</h2>
            <Accordion type="single" collapsible className="w-full space-y-2">
                {statusFaqs.map((faq, index) => (
                    <AccordionItem value={`item-${index}`} key={index} className="bg-card rounded-lg px-4 border">
                        <AccordionTrigger className="text-left hover:no-underline">
                            <div className="flex items-center gap-3">
                            <Badge className={getBadgeClasses(faq.status)}>
                                {faq.status}
                            </Badge>
                            <span>{faq.question}</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground pt-0 pb-4">
                            {faq.answer}
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </div>
      </div>
    </div>
  );
}


export default function WalletPage() {
    return (
        <Suspense fallback={<div>Loading wallet...</div>}>
            <WalletPageComponent />
        </Suspense>
    )
}
