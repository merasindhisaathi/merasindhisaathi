import { Suspense } from "react";
import { notFound,redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { Profile } from "@/lib/models";
import EditProfileView from "./view";
export default function EditProfile({params}:{params:Promise<{profileId:string}>}){return <Suspense fallback={<main className="wrap">Loading profile…</main>}><EditProfileContent params={params}/></Suspense>}
async function EditProfileContent({params}:{params:Promise<{profileId:string}>}){const user=await currentUser();if(!user)redirect("/login");const {profileId}=await params;await connectDb();const p=await Profile.findOne({profileId,owner:user._id,status:{$nin:["removed","rejected"]}}).select("profileId fullName gender dateOfBirth city state education profession about visibility").lean();if(!p)notFound();return <EditProfileView profile={{profileId:p.profileId,fullName:p.fullName,gender:p.gender,dateOfBirth:new Date(p.dateOfBirth).toISOString().slice(0,10),city:p.city||"",state:p.state||"",education:p.education||"",profession:p.profession||"",about:p.about||"",visibility:p.visibility}}/>}
