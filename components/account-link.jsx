"use client";
import { useEffect, useRef, useState } from "react";
import { CircleUserRound, X, ListChecks, ChartNoAxesColumn, Droplets, Settings, Download, UserRound } from "lucide-react";
import { LoginAction } from "./login-action";
import { PasswordForm } from "./password-form";
import { ThemeSwitch } from "./identity";
export function AccountLink({ email, picture, name, method }) {
  const [open,setOpen]=useState(false);
  const root=useRef(null);
  const trigger=useRef(null);
  useEffect(()=>{
    if (!open) return;
    function outside(event) {if (!root.current?.contains(event.target)) setOpen(false);}
    function key(event) {if(event.key==="Escape"){setOpen(false);trigger.current?.focus();}}
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",key);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key);};
  },[open]);
  const avatar=picture
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={picture} alt="" width="36" height="36" referrerPolicy="no-referrer" />
    : <CircleUserRound size={30} aria-hidden="true" />;
  return <div className="profileControl" ref={root}>
    <button ref={trigger} className="accountLink" aria-label="Open profile" aria-expanded={open} aria-controls="profile-panel" onClick={()=>setOpen(!open)}>{avatar}</button>
    {open && <section className="profilePanel" id="profile-panel" aria-label="Your account">
      <button className="profileClose" aria-label="Close profile" onClick={()=>{setOpen(false);trigger.current?.focus();}}><X size={18}/></button>
      <header>{avatar}<div><strong>{name || "Profile"}</strong><small>{email}</small></div></header>
      <nav aria-label="Account shortcuts" onClick={()=>setOpen(false)}>
        <a href="#Checklist"><ListChecks/>My tasks</a><a href="#Progress"><ChartNoAxesColumn/>Progress</a><a href="#Water"><Droplets/>Water</a>
      </nav>
      <div className="profileMenuLinks" onClick={()=>setOpen(false)}><a href="#Profile"><UserRound/>Edit profile</a><a href="#Settings"><Download/>Journal backups</a><a href="#Settings"><Settings/>Settings</a></div>
      <ThemeSwitch settings />
      {method === "google" && <div className="accountLinkForm">
        <h2>Link password sign-in</h2>
        <p>Use your verified Log95 email and password to combine both journals. Google profile and settings are kept.</p>
        <PasswordForm mode="link" email={email} />
      </div>}
      <LoginAction signedIn />
    </section>}
  </div>;
}
