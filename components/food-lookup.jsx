"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, Search, Plus } from "lucide-react";
// Draws the chosen photo on a canvas, so no page address is built from user input.
function PhotoPreview({ file }) {
  const canvas = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let current = true;
    createImageBitmap(file)
      .then((photo) => {
        const target = canvas.current;
        if (current && target) {
          const scale = Math.min(1, 1200 / Math.max(photo.width, photo.height));
          target.width = Math.max(1, Math.round(photo.width * scale));
          target.height = Math.max(1, Math.round(photo.height * scale));
          target
            .getContext("2d")
            .drawImage(photo, 0, 0, target.width, target.height);
          setReady(true);
        }
        photo.close();
      })
      .catch(() => {
        if (current) setReady(false);
      });
    return () => {
      current = false;
    };
  }, [file]);
  return (
    <canvas
      ref={canvas}
      className="foodPreview"
      style={ready ? undefined : { display: "none" }}
      role="img"
      aria-label="Selected meal for review"
    />
  );
}
export function FoodLookup({ initialPhoto, recent, favorites, onAdd }) {
  const [photo, setPhoto] = useState(initialPhoto),
    [cloud, setCloud] = useState(false),
    [file, setFile] = useState(null),
    [names, setNames] = useState([]),
    [q, setQ] = useState(""),
    [results, setResults] = useState([]),
    [pending, setPending] = useState(false),
    [searching, setSearching] = useState(false),
    [message, setMessage] = useState(""),
    [local, setLocal] = useState(true);
  const [weights,setWeights] = useState({});
  const [estimate,setEstimate] = useState(null);
  const input = useRef(null);
  useEffect(() => {
    fetch("/api/food")
      .then((r) => r.json())
      .then((c) => setCloud(c.photo))
      .catch(() => {});
  }, []);
  function choosePhoto(selectedFile) {
    setWeights({});
    setEstimate(null);
    setFile(selectedFile);
  }
  function searchFor(text, grams = null) {
    setEstimate(grams);
    setQ(text);
    setResults([]);
    setSearching(Boolean(text.trim()));
  }
  useEffect(() => {
    if (!q.trim()) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch("/api/food?q=" + encodeURIComponent(q.trim()), {
          signal: ctrl.signal,
        });
        if (!r.ok) throw Error();
        const data = await r.json();
        setResults(data.items);
        setMessage(
          data.items.length
            ? ""
            : "No exact match. Search the main ingredients one at a time, or enter the values from the food label.",
        );
      } catch {
        if (!ctrl.signal.aborted)
          setMessage(
            "Food search could not load. Retry or enter the food below.",
          );
      } finally {
        if (!ctrl.signal.aborted) setSearching(false);
      }
    }, 180);
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [q]);
  async function analyze() {
    if (!file || pending) return;
    setWeights({});
    setEstimate(null);
    setPending(true);
    setNames([]);
    setMessage("");
    try {
      if (local) {
        const { classifyFood } = await import("@/lib/classify-food");
        const suggested = await classifyFood(file);
        setNames(suggested);
        if (!suggested.length)
          setMessage(
            "No recognizable dish. Search for the food by name below.",
          );
      } else {
        const body = new FormData();
        body.set("photo", file);
        const r = await fetch("/api/food", { method: "POST", body });
        const data = await r.json();
        if (!r.ok) throw Error(data.error);
        setNames(data.names);
        setWeights(Object.fromEntries((data.foods || []).map(f => [f.name,f.grams])));
      }
    } catch {
      setMessage(
        "Photo analysis could not finish. Try a clear picture of one dish or search by name.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="foodLookup">
      <div className="lookupHead">
        <h3>Find a food</h3>
        <button
          type="button"
          aria-expanded={photo}
          onClick={() => setPhoto(!photo)}
        >
          <Camera size={16} />
          Upload food photo
        </button>
      </div>
      {photo && (
        <div className="photoDesk">
          <p>
            Choose a clear photo of one dish. Confirm the food and its weight to
            estimate calories.
          </p>
          {cloud && (
            <label className="field">
              <span>Analyzer</span>
              <select
                value={local ? "local" : "cloud"}
                onChange={(e) => setLocal(e.target.value === "local")}
              >
                <option value="local">On this device</option>
                <option value="cloud">
                  OpenAI (sends the photo to OpenAI’s servers)
                </option>
              </select>
            </label>
          )}
          <label className="field">
            <span>Food photo</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={pending}
              onChange={(e) => {
                const f = e.target.files?.[0];
                setNames([]);
                setMessage("");
                if (!f) {
                  choosePhoto(null);
                  return;
                }
                if (
                  !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
                  f.size > (local ? 12000000 : 4000000)
                ) {
                  choosePhoto(null);
                  setMessage(
                    "Choose a JPEG, PNG or WebP under " +
                      (local ? "12" : "4") +
                      " MB.",
                  );
                  return;
                }
                choosePhoto(f);
              }}
            />
          </label>
          {file && <PhotoPreview file={file} />}
          <button type="button" disabled={!file || pending} onClick={analyze}>
            {pending ? "Analyzing photo…" : "Analyze photo"}
          </button>
          <small>
            {local
              ? "Runs on this device. The first scan downloads the recognition tools."
              : "Your photo will be sent to OpenAI."}
          </small>
          {names.length > 0 && (
            <div>
              <strong>Which dish looks right?</strong>
              <div className="chips">
                {names.map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => {
                      searchFor(n,weights[n]);
                      input.current?.focus();
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <small>
                Choose a suggestion to find a nutrition match, or type a
                different food.
              </small>
            </div>
          )}
        </div>
      )}
      {!q && favorites?.length>0 && <div><small>Favorite foods</small><div className="chips">{favorites.map(name=><button type="button" key={name} onClick={()=>searchFor(name)}>{name}</button>)}</div></div>}
      {!q && recent?.length > 0 && <div><small>Recent searches from your meals</small><div className="chips">{recent.map(name=><button key={name} type="button" onClick={()=>searchFor(name)}>{name}</button>)}</div></div>}
      <label className="foodSearch">
        <Search size={17} />
        <input
          ref={input}
          aria-label="Search foods"
          type="search"
          placeholder="Search rice, banana, lentils…"
          value={q}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
          onChange={(e) => searchFor(e.target.value)}
        />
      </label>
      {searching && <small role="status">Searching foods…</small>}
      {results.length > 0 && (
        <div className="foodResults">
          {results.map((f) => (
            <button
              type="button"
              key={f.source}
              onClick={() => {
                onAdd([{ ...f, quantity: String((estimate || 100) / 100) }]);
                searchFor("");
                setMessage("");
              }}
            >
              <span>
                {f.name}
                <small>{f.kcal || "Unknown"} kcal per 100 g · {estimate ? "estimated " + estimate + " g" : "starting portion 100 g"}, adjustable · {f.source.split(" #")[0]}</small>
                <small>{[["Protein", f.protein], ["Carbs", f.carbs], ["Fat", f.fat]].map(([label, value]) => label + " " + (value === "" ? "unknown" : value + " g")).join(" · ")}</small>
              </span>
              <Plus size={16} />
            </button>
          ))}
        </div>
      )}
      {message && <small role="status">{message}</small>}
    </section>
  );
}
