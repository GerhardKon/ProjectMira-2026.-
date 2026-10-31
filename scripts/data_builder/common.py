import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent

def load_existing_events():
    path = ROOT / "frontend/src/data/russiaTimelineEncyclopedia.js"
    content = path.read_text(encoding="utf-8")
    m = re.search(r"export const russiaTimelineEncyclopedia = (\[.*\]);", content, re.DOTALL)
    if not m:
        raise ValueError("Could not find russiaTimelineEncyclopedia in file")
    data_str = m.group(1)
    data_str = re.sub(r",\s*([\]\}])", r"\1", data_str)
    return json.loads(data_str)

def get_existing_for_epoch(epoch_num, min_year, max_year):
    all_ev = load_existing_events()
    res = []
    for ev in all_ev:
        y = ev["year"]
        if min_year <= y <= max_year:
            res.append(ev)
    return res

def write_epoch_file(filename, var_name, epoch_title, events):
    if len(events) != 100:
        raise ValueError(f"Epoch {filename} must have exactly 100 events, but got {len(events)}")
    
    # Sort events by year
    events.sort(key=lambda x: (x["year"], x.get("id", "")))
    
    # Validate each event
    for i, ev in enumerate(events):
        for req in ["id", "title", "year", "type", "categories", "locationName", "region", "latitude", "longitude", "datePrecision", "description", "fullText", "sources", "participants", "relatedEvents", "examTags"]:
            if req not in ev:
                raise ValueError(f"Event {ev.get('id', i)} missing required field: {req}")
        if not (-90 <= ev["latitude"] <= 90):
            raise ValueError(f"Event {ev['id']} invalid latitude: {ev['latitude']}")
        if not (-180 <= ev["longitude"] <= 180):
            raise ValueError(f"Event {ev['id']} invalid longitude: {ev['longitude']}")

    out_path = ROOT / "frontend/src/data/russia" / filename
    
    js_content = f"""/**
 * {epoch_title}
 * MIRA Master Historical Encyclopedia — Russian & Eurasian Continental Space.
 * Total events: {len(events)} (Strictly chronologically calibrated, WGS84, academic sources).
 */

export const {var_name} = {json.dumps(events, ensure_ascii=False, indent=2)};
"""
    out_path.write_text(js_content, encoding="utf-8")
    print(f"✓ Successfully wrote {out_path} ({len(events)} events)")
