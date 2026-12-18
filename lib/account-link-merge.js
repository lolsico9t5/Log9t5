import { blank } from "./journal.js";
import { mergeJournal } from "./journal-merge.js";

export function mergeLinkedJournals(googleJournal, passwordJournal) {
  const merged = mergeJournal(blank(), googleJournal, passwordJournal);
  merged.prefs = structuredClone(googleJournal.prefs);
  return merged;
}
