import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { Profile } from "@/lib/models";
import AdminShell from "./shell";
type QueueProfile={profileId:string;fullName:string;gender:string;dateOfBirth:string;city?:string;state?:string;education?:string;profession?:string;status:string;visibility:string};
export default function AdminPage(){return <Suspense fallback={<main className="wrap">Loading moderation queue…</main>}><AdminContent/></Suspense>}
async function AdminContent(){const user=await currentUser();if(!user)redirect("/login");if(user.role!=="admin"&&user.role!=="moderator")redirect("/dashboard");await connectDb();const records=await Profile.find({status:{$in:["submitted","under_review"]}}).select("profileId fullName gender dateOfBirth city state education profession status visibility createdAt").sort({createdAt:1}).limit(100).lean();const profiles:QueueProfile[]=records.map(p=>({profileId:p.profileId,fullName:p.fullName,gender:p.gender,dateOfBirth:new Date(p.dateOfBirth).toISOString(),city:p.city,state:p.state,education:p.education,profession:p.profession,status:p.status,visibility:p.visibility}));return <AdminShell profiles={profiles}/>}
