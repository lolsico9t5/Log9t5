import { useState } from "react";
import { PasswordInput } from "../password-input";
import { JournalBackup } from "@/components/journal-backup";
import { blank } from "@/lib/journal";
import { Field } from "@/components/journal-fields";
import { ThemeSwitch } from "@/components/identity";
import { ReminderSettings } from "@/components/water-reminder";
import { Panel } from "../journal-controls";

export function SettingsScreen({
  j,
  save,
  mode,
  email,
  reminder,
  today,
  commit,
  setMsg, method,
}) {
  const [erasing,setErasing] = useState(false);
  const [proof,setProof] = useState("");
  const [notice,setNotice] = useState("");
  const [working,setWorking] = useState(false);
  async function startErase() {
    setWorking(true);
    setNotice("");
    try {
      if (method === "google") {
        const result = await fetch("/api/journal", {method:"POST",headers:{"content-type":"application/json"},body:"{}"});
        if (!result.ok) throw Error((await result.json()).error || "Could not send the confirmation code.");
      }
      setErasing(true);
    } catch (err) {setNotice(err.message);}
    finally {setWorking(false);}
  }
  return (
    <>
      <Panel title="Journal preferences">
        <ThemeSwitch settings />
        <label className="check">
          <input
            type="checkbox"
            checked={!!j.prefs.largeText}
            onChange={(e) =>
              save(
                {
                  ...j,
                  prefs: {
                    ...j.prefs,
                    largeText: e.target.checked,
                  },
                },
                "Reading size saved",
                false,
              )
            }
          />
          Larger reading text
        </label>
        <Field title="Default unit for new workouts">
          <select
            value={j.prefs.unit}
            onChange={(e) =>
              save(
                {
                  ...j,
                  prefs: { ...j.prefs, unit: e.target.value },
                },
                "Unit saved",
                false,
              )
            }
          >
            <option>kg</option>
            <option>lb</option>
          </select>
        </Field>
        <label className="check">
          <input
            type="checkbox"
            checked={j.prefs.calories}
            onChange={(e) =>
              save(
                {
                  ...j,
                  prefs: { ...j.prefs, calories: e.target.checked },
                },
                "Preference saved",
                false,
              )
            }
          />
          Show calorie totals
        </label>
      </Panel>
      <Panel title="Account">
        <p>
          {mode === "account"
            ? "Your private journal is connected."
            : "Your journal is saved in this browser."}
        </p>
        {mode === "account" && email && (
          <p className="settingsEmail">
            <strong>Email</strong> {email}
          </p>
        )}
        <a className="underLink" href="#Profile">
          {mode === "account" ? "Open profile" : "Sign in to your account"}
        </a>
      </Panel>
      <ReminderSettings reminder={reminder} />
      <Panel title="Data and privacy">
        <p>
          {mode === "account"
            ? "Your entries are saved to your private account journal."
            : "Your entries are saved in this browser on this device. Clearing site data removes them."}{" "}
          An exported JSON file contains readable journal entries. Keep it somewhere private. Photo suggestions run on this device
          by default. Choosing the optional OpenAI analyzer sends the selected
          photo to OpenAI. Log95 saves the meal details you confirm.
        </p>
        <JournalBackup j={j} commit={commit} email={email} today={today} />
        {erasing ? <form onSubmit={async event => {
          event.preventDefault();
          setWorking(true);
          try {
            if (await commit(blank(),proof)) {
              reminder.stop();
              setMsg("Journal cleared");
            } else setNotice("Could not erase the journal. Check your confirmation and try again.");
          } finally {setWorking(false);setProof("");}
        }}>
          <p>This clears all entries, routines and preferences. Download a backup first if you want to keep them.</p>
          <label className="field">{method === "password" ? "Current Log95 password" : "Confirmation code sent to your Google email"}
            <PasswordInput required maxLength={128} autoComplete={method === "password" ? "current-password" : "one-time-code"} value={proof} onChange={e => setProof(e.target.value)}/>
          </label>
          <button className="danger" disabled={working}>Confirm journal erasure</button>
          <button type="button" disabled={working} onClick={() => {setErasing(false);setProof("");}}>Cancel</button>
        </form> : <button className="danger" disabled={working} onClick={startErase}>Erase journal data</button>}
        <p role="status">{notice}</p>
      </Panel>
    </>
  );
}
