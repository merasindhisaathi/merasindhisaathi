import { Suspense } from "react";
import { notFound,redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { Profile } from "@/lib/models";
import ProfileDetailsView from "./profile-view";
export default function ProfileDetails({params}:{params:Promise<{profileId:string}>}){return <Suspense fallback={<main className="wrap">Loading profile…</main>}><ProfileContent params={params}/></Suspense>}
async function ProfileContent({params}:{params:Promise<{profileId:string}>}){const user=await currentUser();if(!user)redirect("/login");const {profileId}=await params;await connectDb();const profile=await Profile.findOne({profileId,status:{$nin:["removed","rejected"]}}).select("profileId owner fullName gender dateOfBirth city state education profession about status visibility updatedAt").lean();if(!profile)notFound();const owner=String(profile.owner)===String(user._id);const visible=["active","verified"].includes(profile.status)&&profile.visibility==="members";if(!owner&&!visible)notFound();const now=new Date(),dob=new Date(profile.dateOfBirth);const age=now.getUTCFullYear()-dob.getUTCFullYear()-(now.getUTCMonth()<dob.getUTCMonth()||(now.getUTCMonth()===dob.getUTCMonth()&&now.getUTCDate()<dob.getUTCDate())?1:0);return <ProfileDetailsView owner={owner} profile={{profileId:profile.profileId,fullName:profile.fullName,gender:profile.gender,age,city:profile.city,state:profile.state,education:profile.education,profession:profile.profession,about:profile.about,status:profile.status}}/>}
