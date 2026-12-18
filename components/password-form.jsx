"use client";
import { PasswordInput } from "./password-input";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function PasswordForm({ mode, email = "" }) {
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const router = useRouter();
  async function submit(event) {
    event.preventDefault();
    setBusy(true);setMessage("");
    const form=new FormData(event.currentTarget);
    const body={email:form.get("email"),password:form.get("password")};
    if (mode==="verify" || mode==="set-password") body.token=location.hash.slice(1);
    try {
      const response=await fetch("/api/account/"+mode,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
      const data=await response.json();
      if(!response.ok) throw Error(data.error || "Please try again.");
      if(mode==="login") {router.replace("/");return;}
      if(mode==="link") {window.location.reload();return;}
      if(mode==="verify" || mode==="set-password") history.replaceState(null,"",location.pathname);
      setMessage(data.message || "Done.");
    } catch(error) {setMessage(error.message || "Please try again.");}
    finally {setBusy(false);}
  }
  const wantsEmail=["register","reset","login","link"].includes(mode);
  const wantsPassword=["login","link","verify","set-password"].includes(mode);
  return <form onSubmit={submit} className="accountForm">
    {wantsEmail && <label className="field"><span>Email</span><input name="email" type="email" autoComplete="email" defaultValue={email} required maxLength={254}/></label>}
    {wantsPassword && <label className="field"><span>{mode==="verify" || mode==="set-password" ? "Choose a password (12 characters minimum)" : "Password"}</span><PasswordInput name="password" autoComplete={mode==="login" || mode==="link" ? "current-password" : "new-password"} required minLength={mode==="login" ? 1 : 12} maxLength={128}/></label>}
    <button className="primary" disabled={busy}>{busy ? "Please wait…" : ({register:"Send verification email",reset:"Send reset email",login:"Log in",verify:"Set password", "set-password":"Save new password",link:"Link account"})[mode]}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
