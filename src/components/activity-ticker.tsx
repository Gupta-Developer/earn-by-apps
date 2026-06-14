
"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Task } from "@/lib/types";


type SimulatedActivity = {
  id: number;
  userName: string;
  reward: number;
  taskName: string;
};

const names = [
  "Rohan Mehra", "Priya Singh", "Amit Patel", "Sneha Gupta", "Vikram Kumar", 
  "Anjali Sharma", "Karan Verma", "Neha Reddy", "Sumit Joshi", "Pooja Desai",
  "Arun Kumar", "Sunita Rao", "Rajesh Nair", "Deepika Iyer", "Manoj Tiwari",
  "Kavita Pillai", "Sanjay Yadav", "Meena Krishnan", "Vijay Mehta", "Geeta Shah",
  "Alok Nath", "Divya Bhatt", "Gaurav Choudhary", "Isha Negi", "Harish Pandey",
  "Jyoti Chauhan", "Kapil Dev", "Lata Mangeshkar", "Mohan Lal", "Nisha Kothari",
  "Om Prakash", "Parvati Menon", "Qamar Ahmed", "Rina D'Souza", "Suresh Raina",
  "Tina Ahuja", "Umar Akmal", "Vani Kapoor", "Wasim Khan", "Xavier Pinto",
  "Yash Gupta", "Zoya Agarwal", "Aarav Singh", "Aanya Sharma", "Advik Reddy",
  "Anaya Patel", "Arjun Kumar", "Avani Gupta", "Darsh Tiwari", "Diya Verma",
  "Hridaan Joshi", "Ishaan Nair", "Kabir Mehta", "Kiara Rao", "Krish Shah",
  "Myra Krishnan", "Neel Pillai", "Prisha Iyer", "Reyansh Desai", "Saanvi Mehra",
  "Sai Kumar", "Samaira Yadav", "Shaurya Bhatt", "Siya Chauhan", "Vihaan Pandey",
  "Zara Khan", "Ayaan Ali", "Anika Singh", "Dhruv Sharma", "Eva Reddy"
];

const ActivityItem = ({ activity }: { activity: SimulatedActivity }) => (
    <div className="flex items-center text-sm px-4">
        <Zap className="w-4 h-4 text-accent mr-2 flex-shrink-0" />
        <span className="font-semibold text-foreground">{activity.userName}</span>
        <span className="text-muted-foreground mx-1">earned</span>
        <span className="font-semibold text-accent">₹{activity.reward}</span>
        <span className="text-muted-foreground mx-1">from</span>
        <span className="font-semibold text-foreground">{activity.taskName}</span>
    </div>
);

export default function ActivityTicker() {
  const [activities, setActivities] = useState<SimulatedActivity[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const fetchTasks = async () => {
        try {
            const tasksCollection = collection(db, "tasks");
            const q = query(tasksCollection);
            const tasksSnapshot = await getDocs(q);
            const tasksList = tasksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
            setTasks(tasksList);
        } catch (error) {
            console.error("Error fetching tasks for ticker: ", error);
        }
    };
    fetchTasks();
  }, []);

  useEffect(() => {
    if (tasks.length > 0) {
      const generateRandomActivity = (id: number): SimulatedActivity => {
        const randomTask = tasks[Math.floor(Math.random() * tasks.length)];
        return {
          id: id,
          userName: names[Math.floor(Math.random() * names.length)],
          reward: randomTask.reward,
          taskName: randomTask.name,
        };
      };
      
      const initialActivities = Array.from({ length: 15 }, (_, i) => generateRandomActivity(i));
      setActivities(initialActivities);
    }
  }, [tasks]);

  if (!activities.length) {
      return null;
  }

  return (
    <div className="w-full bg-secondary/80 backdrop-blur-sm border-b overflow-hidden">
        <div className="relative flex whitespace-nowrap py-2 h-9 items-center">
            <div className="animate-marquee flex">
                {activities.map((activity) => (
                    <ActivityItem key={`1-${activity.id}`} activity={activity} />
                ))}
            </div>
            <div className="animate-marquee2 absolute top-0 flex items-center h-full">
                 {activities.map((activity) => (
                    <ActivityItem key={`2-${activity.id}`} activity={activity} />
                ))}
            </div>
        </div>
    </div>
  );
}
