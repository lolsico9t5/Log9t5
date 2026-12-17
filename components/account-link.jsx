"use client";
import { useEffect, useRef, useState } from "react";
import { CircleUserRound, X } from "lucide-react";
import { LoginAction } from "./login-action";
import { PasswordForm } from "./password-form";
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
    <button ref={trigger} className="accountLink" aria-label="Open profile" aria-expanded={open} aria-controls="profile-panel" onClick={()=>setOpen(!open)}>{avatar}<span>Profile</span></button>
    {open && <section className="profilePanel" id="profile-panel" aria-label="Your account">
      <button className="profileClose" aria-label="Close profile" onClick={()=>{setOpen(false);trigger.current?.focus();}}><X size={18}/></button>
      <header>{avatar}<div><strong>{name || "My profile"}</strong><small>{email}</small></div></header>
      <nav aria-label="Account shortcuts" onClick={()=>setOpen(false)}>
        <a href="#Profile">My profile</a><a href="#Checklist">My tasks</a><a href="#Progress">Progress</a><a href="#Settings">Settings and backups</a>
      </nav>
      {method === "google" && <details><summary>Link an email account</summary><p>Use the password for your verified Log95 account with this same email address.</p><PasswordForm mode="link" /></details>}
      <LoginAction signedIn />
    </section>}
  </div>;
}
