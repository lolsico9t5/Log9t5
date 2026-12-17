import { useState } from "react";
import { ThemeSwitch } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import { shift } from "@/lib/journal";

export function ProfileScreen({ user, j, commit, events, today }) {
  const [name, setName] = useState(j.prefs.displayName ?? user.fullName ?? "");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");
  async function changePhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoMessage("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5000000) {
      setPhotoMessage("Choose a JPG, PNG or WebP image smaller than 5 MB.");
      return;
    }
    setPhotoBusy(true);
    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const context = canvas.getContext("2d");
      const side = Math.min(bitmap.width, bitmap.height);
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, 256, 256);
      context.drawImage(bitmap, (bitmap.width-side)/2, (bitmap.height-side)/2, side, side, 0, 0, 256, 256);
      const profilePhoto = canvas.toDataURL("image/jpeg", 0.8);
      if (profilePhoto.length > 120000) throw Error("Image too large");
      if (await commit({...j, prefs: {...j.prefs, profilePhoto}})) setPhotoMessage("Profile photo saved.");
      else setPhotoMessage("Could not save the photo. Please try again.");
    } catch {
      setPhotoMessage("This image could not be saved. Try another photo.");
    } finally {
      bitmap?.close();
      setPhotoBusy(false);
    }
  }
  const days = [...events.keys()].filter((d) => d <= today).sort();
  let previous = "",
    current = 0,
    longest = 0;
  for (const day of days) {
    current = previous === shift(day, -1) ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = day;
  }
  if (previous < shift(today, -1)) current = 0;
  return (
    <section className="profileSheet">
      <header>
        {j.prefs.profilePhoto || user.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={j.prefs.profilePhoto || user.picture}
            alt=""
            width="64"
            height="64"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="initial">
            {(j.prefs.displayName || user.fullName || user.email)
              .slice(0, 1)
              .toUpperCase()}
          </span>
        )}
        <div>
          <h2>{j.prefs.displayName || user.fullName || "My profile"}</h2>
          <p>{user.email}</p>
        </div>
      </header>
      <div className="profilePhotoControls">
        <label className="action">Change photo<input aria-label="Change profile photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={photoBusy} onChange={changePhoto}/></label>
        {j.prefs.profilePhoto && <button className="action" disabled={photoBusy} onClick={async()=>{
          setPhotoBusy(true);
          const prefs = {...j.prefs};
          delete prefs.profilePhoto;
          const saved = await commit({...j,prefs});
          setPhotoMessage(saved ? "Custom photo removed." : "Could not remove the photo. Try again.");
          setPhotoBusy(false);
        }}>Remove photo</button>}
        <p role="status">{photoBusy ? "Saving photo…" : photoMessage}</p>
      </div>
      <div className="glance">
        <span>
          Active days<b>{days.length}</b>
        </span>
        <span>
          Current streak<b>{current} days</b>
        </span>
        <span>
          Longest streak<b>{longest} days</b>
        </span>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await commit({
            ...j,
            prefs: { ...j.prefs, displayName: name.trim() },
          });
        }}
      >
        <label className="field">
          <span>Display name</span>
          <input
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button className="action">Save name</button>
      </form>
      <ThemeSwitch settings />
      <LoginAction signedIn />
    </section>
  );
}
