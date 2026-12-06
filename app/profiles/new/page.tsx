import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import ProfileCreation from "./create-view";
export default function NewProfile(){return <Suspense fallback={<main className="wrap">Checking your account…</main>}><NewProfileContent/></Suspense>}
async function NewProfileContent(){if(!await currentUser())redirect("/login");return <ProfileCreation/>}
