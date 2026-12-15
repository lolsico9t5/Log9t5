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
  setMsg,
}) {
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
        <div className="toolbar">
          <button
            className="danger"
            onClick={() => {
              if (
                confirm(
                  "Clear this account journal, including entries, routines and preferences? Earlier migration copies and downloaded backups are kept.",
                )
              )
                void commit(blank()).then((ok) => {
                  if (ok) {
                    reminder.stop();
                    setMsg("Journal cleared");
                  }
                });
            }}
          >
            Erase journal data
          </button>
        </div>
      </Panel>
    </>
  );
}
