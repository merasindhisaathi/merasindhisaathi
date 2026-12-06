"use client";
import { createContext,useCallback,useContext,useEffect,useMemo,useSyncExternalStore } from "react";
import { hindi } from "./translations/hindi";
import { sindhi } from "./translations/sindhi";
import { generatedHindi } from "./translations/generated/hindi";
import { generatedSindhi } from "./translations/generated/sindhi";
import { longformHindi, longformSindhi } from "./translations/longform";
export type Language="en"|"hi"|"sd";
const dictionary:Record<Language,Record<string,string>>={en:{},hi:{...generatedHindi,...hindi,...longformHindi},sd:{...generatedSindhi,...sindhi,...longformSindhi}};
type ContextValue={language:Language;setLanguage:(language:Language)=>void;t:(text:string)=>string};
const Context=createContext<ContextValue|null>(null);
const languageEvent="mss-language-change";
function subscribe(callback:()=>void){window.addEventListener(languageEvent,callback);return()=>window.removeEventListener(languageEvent,callback)}
function getLanguage():Language{const stored=localStorage.getItem("mss-language");return stored==="hi"||stored==="sd"?stored:"en"}
function getServerLanguage():Language{return "en"}
export function LanguageProvider({children}:{children:React.ReactNode}){
 const language=useSyncExternalStore(subscribe,getLanguage,getServerLanguage);
 const setLanguage=useCallback((next:Language)=>{localStorage.setItem("mss-language",next);window.dispatchEvent(new Event(languageEvent))},[]);
 useEffect(()=>{document.documentElement.lang=language;document.documentElement.dir=language==="sd"?"rtl":"ltr"},[language]);
 const value=useMemo(()=>({language,setLanguage,t:(text:string)=>dictionary[language][text]??text}),[language,setLanguage]);
 return <Context.Provider value={value}>{children}</Context.Provider>
}
export function useLanguage(){const value=useContext(Context);if(!value)throw new Error("LanguageProvider is missing");return value}
