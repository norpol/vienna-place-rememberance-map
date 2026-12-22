import { useMemo } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import {
  campaigns,
  type CampaignId,
  districtName,
  empty,
  municipalities,
  types,
  years,
  type Filters,
  type Place,
} from "./atlas";

type Field = {
  key: Exclude<
    keyof Filters,
    "restoration" | "campaign" | "heritage" | "landmark"
  >;
  label: string;
  all: string;
  options: [string, string][];
};

function fields(all: Place[], de: boolean): Field[] {
  const districts = [...new Set(all.flatMap((p) => p.districts))].sort(
    (a, b) => a - b,
  );
  return [
    {
      key: "district",
      label: de ? "Bezirk in Groß-Wien" : "Greater Vienna district",
      all: de ? "Alle Bezirke" : "All districts",
      options: districts.map((d) => [String(d), districtName(d)]),
    },
    {
      key: "kind",
      label: de ? "Art des Ortes" : "Place type",
      all: de ? "Alle Arten" : "All types",
      options: Object.entries(types).map(([v, n]) => [v, n[de ? 1 : 0]]),
    },
    {
      key: "town",
      label: de ? "Gemeinde vor Okt. 1938" : "Town before Oct. 1938",
      all: de ? "Alle" : "All towns",
      options: municipalities(all).map((n) => [n, n]),
    },
    {
      key: "year",
      label: de ? "Jahr" : "Year of change",
      all: de ? "Alle Jahre" : "All years",
      options: years.map((y) => [String(y), String(y)]),
    },
    {
      key: "site",
      label: de ? "Standort" : "Site",
      all: de ? "Alle Standorte" : "All sites",
      options: [
        ["current", de ? "Heute bestehend" : "Existing sites"],
        ["former", de ? "Historischer Standort" : "Former sites"],
      ],
    },
    {
      key: "profile",
      label: de ? "Personen" : "People",
      all: de ? "Alle Orte" : "All places",
      options: [
        ["bio", de ? "Mit Biografie" : "With biography"],
        ["portrait", de ? "Mit Porträt" : "With portrait"],
      ],
    },
  ];
}

export function FilterPanel({
  all,
  de,
  value,
  open,
  toggle,
  change,
}: {
  all: Place[];
  de: boolean;
  value: Filters;
  open: boolean;
  toggle: () => void;
  change: (f: Partial<Filters>) => void;
}) {
  const { restoration, campaign, heritage, landmark } = value;
  const counts = useMemo(() => {
    const totals = new Map<CampaignId, number>();
    for (const place of all)
      for (const { id } of place.campaigns ?? [])
        totals.set(id, (totals.get(id) ?? 0) + 1);
    return totals;
  }, [all]);
  const restored =
    restoration === "restored" || restoration === "changed-again";
  const group = !restoration ? "" : restored ? "restored" : "not-restored";
  const refine = restored ? "changed-again" : "retained";
  const options = useMemo(() => fields(all, de), [all, de]);
  const applied = options.filter((field) => value[field.key]);
  return (
    <div className="filter-panel">
      <div className="topics">
        <select
          name="campaign"
          aria-label={de ? "Kampagne oder Thema" : "Campaign or theme"}
          value={campaign}
          onChange={(e) => {
            const id = e.target.value as Filters["campaign"];
            change({
              campaign: id,
              restoration: id === "first-names" ? "" : restoration,
            });
          }}
        >
          <option value="">
            {de ? "Alle Kampagnen und Themen" : "All campaigns and themes"}
          </option>
          {(Object.keys(campaigns) as CampaignId[]).map((id) => (
            <option value={id} key={id}>
              {campaigns[id][de ? 1 : 0]} ({counts.get(id)})
            </option>
          ))}
        </select>
        <button
          className="heritage-toggle"
          aria-pressed={!!heritage}
          onClick={() => change({ heritage: heritage ? "" : "jewish" })}
        >
          <span aria-hidden="true">{heritage ? "✓" : ""}</span>
          {de ? "Jüdisches Erbe" : "Jewish heritage"}
        </button>
        <select
          name="landmark"
          aria-label={de ? "Denkmäler und Gebäude" : "Monuments and buildings"}
          value={landmark}
          onChange={(e) =>
            change({ landmark: e.target.value as Filters["landmark"] })
          }
        >
          <option value="">{de ? "Denkmalfilter" : "Monument filter"}</option>
          <option value="any">
            {de ? "Mit Denkmal oder Bauwerk" : "Memorial or building"}
          </option>
          <option value="memorial">{de ? "Gedenkzeichen" : "Memorials"}</option>
          <option value="building">
            {de ? "Geschützte Bauten" : "Listed buildings"}
          </option>
          <option value="wlm">Wiki Loves Monuments</option>
        </select>
      </div>
      <div className="row">
        <span id="previous-name">{de ? "Früherer Name" : "Previous name"}</span>
        <button
          className="filter"
          aria-expanded={open}
          aria-controls="advanced-filters"
          onClick={toggle}
        >
          <SlidersHorizontal />
          {de ? "Weitere Filter" : "More filters"}
          {applied.length > 0 && <b>{applied.length}</b>}
          <ChevronDown />
        </button>
      </div>
      <div className="outcomes" role="group" aria-labelledby="previous-name">
        {(["", "restored", "not-restored"] as const).map((id, i) => (
          <button
            key={id}
            disabled={!!id && campaign === "first-names"}
            aria-pressed={group === id}
            onClick={() => {
              if (group !== id) change({ restoration: id });
            }}
          >
            {
              (de
                ? ["Alle", "Rückbenannt", "Nicht rückbenannt"]
                : ["All", "Restored", "Not restored"])[i]
            }
          </button>
        ))}
      </div>
      {campaign === "first-names" && (
        <div className="refine">
          <p>
            {de
              ? "Bei Erstbenennungen entfällt die Frage der Rückbenennung."
              : "Restoration filters do not apply to first official names."}
          </p>
        </div>
      )}
      {group && (
        <div className="refine">
          <p>
            {restored
              ? de
                ? "Der genaue frühere Name kehrte zurück."
                : "The exact name used before the change returned."
              : de
                ? "Keine Rückkehr zum früheren Wortlaut belegt."
                : "No return of the exact previous name is recorded."}
          </p>
          <label>
            <input
              type="checkbox"
              checked={restoration === refine}
              onChange={(e) =>
                change({ restoration: e.target.checked ? refine : group })
              }
            />
            {restored
              ? de
                ? "Danach erneut umbenannt"
                : "Renamed again after restoration"
              : de
                ? "Keine spätere Umbenennung belegt"
                : "No later name change recorded"}
          </label>
        </div>
      )}
      <div id="advanced-filters" hidden={!open}>
        {options.map(({ key, label, all, options }) => (
          <label key={key}>
            {label}
            <select
              value={value[key] || ""}
              name={key}
              onChange={(e) =>
                change({
                  [key]:
                    key === "year" ? Number(e.target.value) : e.target.value,
                })
              }
            >
              <option value="">{all}</option>
              {options.map(([id, text]) => (
                <option key={id} value={id}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {!open && applied.length > 0 && (
        <div className="applied">
          {applied.map(({ key, options }) => (
            <button key={key} onClick={() => change({ [key]: empty[key] })}>
              {options.find(([id]) => id === String(value[key]))?.[1]} <X />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
