import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { Profile } from "@/lib/models";
import DashboardView from "./view";
export default function Dashboard(){return <Suspense fallback={<main className="wrap">Loading your profiles…</main>}><DashboardContent/></Suspense>}
async function DashboardContent(){const user=await currentUser();if(!user)redirect("/login");await connectDb();const profiles=await Profile.find({owner:user._id}).select("profileId fullName gender status visibility updatedAt").sort({updatedAt:-1}).lean();return <DashboardView email={user.email} role={user.role} profiles={profiles.map(profile=>({profileId:profile.profileId,fullName:profile.fullName,gender:profile.gender,status:profile.status,visibility:profile.visibility}))}/>}
