#!/usr/bin/env python3
"""
Harvest, reconcile, geocode, ward-join, and export verified Oldham public activity records.
Generates:
  - public/data/activities-access/oldham-activity-venues.csv
  - public/data/activities-access/oldham-activities.csv
  - public/data/activities-access/oldham-session-occurrences.csv
  - public/data/activities-access/oldham-activity-discrepancies-audit.csv
  - public/data/activities-access/source-manifest.json
  - src/data/activitiesAccessData.ts
"""

from __future__ import annotations

import csv
import datetime as dt
import html
import json
import os
import re
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
OUT_PUBLIC = ROOT / "public" / "data" / "activities-access"
OUT_TS = ROOT / "src" / "data" / "activitiesAccessData.ts"
WARD_GEOJSON = ROOT / "public" / "data" / "education-pack" / "oldham-ward-neet-16-17.geojson"

CHECKED_DATE = "2026-11-28"
REFERENCE_TODAY = "2026-11-27"  # Keep 2026-11-20..26 as expired historical records, 2026-11-27..12-13 as active
DEFAULT_WEEK_START = "2026-11-30"
DEFAULT_DATE = "2026-12-03"
WINDOW_START = "2026-11-20"
WINDOW_END = "2026-12-13"

# Official Oldham Ward -> District mapping (matches src/lib/populationMetrics.ts)
WARD_TO_DISTRICT: dict[str, str] = {
    "Chadderton Central": "Chadderton",
    "Chadderton North": "Chadderton",
    "Chadderton South": "Chadderton",
    "Alexandra": "East Oldham",
    "St James'": "East Oldham",
    "St James": "East Oldham",
    "St Mary's": "East Oldham",
    "St Marys": "East Oldham",
    "Waterhead": "East Oldham",
    "Failsworth East": "Failsworth & Hollinwood",
    "Failsworth West": "Failsworth & Hollinwood",
    "Hollinwood": "Failsworth & Hollinwood",
    "Royton North": "Royton",
    "Royton South": "Royton",
    "Saddleworth North": "Saddleworth & Lees",
    "Saddleworth South": "Saddleworth & Lees",
    "Saddleworth West and Lees": "Saddleworth & Lees",
    "Saddleworth West & Lees": "Saddleworth & Lees",
    "Crompton": "Shaw & Crompton",
    "Shaw": "Shaw & Crompton",
    "Coldhurst": "West Oldham",
    "Medlock Vale": "West Oldham",
    "Werneth": "West Oldham",
}

# Reused existing venues from src/data/existingOfferData.ts
EXISTING_VENUES: dict[str, dict[str, Any]] = {
    "royton-town-hall": {
        "name": "Royton Town Hall",
        "address": "Rochdale Road, Royton, Oldham",
        "postcode": "OL2 5BE",
        "lat": 53.5566,
        "lng": -2.1263,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with provider",
    },
    "shaw-youth": {
        "name": "1 Newtown Street, Shaw",
        "address": "1 Newtown Street, Shaw, Oldham",
        "postcode": "OL2 8NX",
        "lat": 53.5763,
        "lng": -2.0934,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published; confirm with Oldham Youth Service",
    },
    "alt-cafe": {
        "name": "Alt Community Café, Cherry Avenue",
        "address": "Cherry Avenue, Alt Estate, Oldham",
        "postcode": "OL8 2HS",
        "lat": 53.526268,
        "lng": -2.086017,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published; confirm with Oldham Youth Service",
    },
    "roc-academy": {
        "name": "E-ACT Royton and Crompton Academy, Blackshaw Lane",
        "address": "Blackshaw Lane, Royton, Oldham",
        "postcode": "OL2 6NT",
        "lat": 53.5669,
        "lng": -2.1067,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "School campus; confirm session access with Oldham Youth Service",
    },
    "broadfield": {
        "name": "Broadfield Primary School, Goddard Street",
        "address": "Goddard Street, Hathershaw, Oldham",
        "postcode": "OL8 1LH",
        "lat": 53.532602,
        "lng": -2.110636,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "School campus; confirm session access with Oldham Youth Service",
    },
    "park-hub": {
        "name": "The Park Community Hub, Limeside",
        "address": "Limeside Road / Park Road, Limeside, Oldham",
        "postcode": "OL8 3SH",
        "lat": 53.518636,
        "lng": -2.12728,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published; confirm with Oldham Youth Service",
    },
    "failsworth-campus": {
        "name": "Failsworth School and Sports Centre campus, Brierley Avenue",
        "address": "Brierley Avenue, Failsworth, Manchester",
        "postcode": "M35 9HA",
        "lat": 53.507693,
        "lng": -2.146336,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Outdoor MUGA / leisure campus; confirm access by activity",
    },
    "sholver-centre": {
        "name": "Sholver Community Centre",
        "address": "Sholver Lane, Sholver, Oldham",
        "postcode": "OL1 4NT",
        "lat": 53.565123,
        "lng": -2.074454,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published; confirm with Oldham Youth Service",
    },
    "mahdlo": {
        "name": "Mahdlo Youth Zone, Egerton Street",
        "address": "Egerton Street, Oldham",
        "postcode": "OL1 3SE",
        "lat": 53.543641,
        "lng": -2.109714,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Dedicated youth zone with published Ability / additional needs offer; confirm specific venue adjustments with Mahdlo",
    },
    "alexandra-family": {
        "name": "Alexandra Family Hub, Wildmoor Avenue",
        "address": "Wildmoor Avenue, Oldham",
        "postcode": "OL4 5PU",
        "lat": 53.5316,
        "lng": -2.0686,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Family Hub",
    },
    "beever-family": {
        "name": "Beever Family Hub, Moorby Street",
        "address": "Beever Primary School grounds, Moorby Street, Oldham",
        "postcode": "OL1 3QU",
        "lat": 53.547466,
        "lng": -2.103898,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Family Hub",
    },
    "medlock-family": {
        "name": "Medlock Vale Family Hub (Honeywell Centre)",
        "address": "Hadfield Street, Hathershaw, Oldham",
        "postcode": "OL8 3BP",
        "lat": 53.527657,
        "lng": -2.112448,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Family Hub",
    },
    "oldham-library": {
        "name": "Oldham Library & Lifelong Learning Centre",
        "address": "Cultural Quarter, Greaves Street, Oldham",
        "postcode": "OL1 1AL",
        "lat": 53.54018,
        "lng": -2.109252,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Public library building with lift access; confirm activity-specific adjustments with Oldham Libraries",
    },
    "shaw-family": {
        "name": "Shaw and Crompton Family Hub, High Street",
        "address": "High Street, Shaw, Oldham",
        "postcode": "OL2 8RF",
        "lat": 53.575013,
        "lng": -2.095599,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Family Hub",
    },
    "spring-family": {
        "name": "Spring Meadows Family Hub, Leamington Street",
        "address": "Littlemoor Primary School grounds, Leamington Street, Oldham",
        "postcode": "OL4 2RN",
        "lat": 53.548992,
        "lng": -2.08404,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Family Hub",
    },
    "stanley-family": {
        "name": "Stanley Road Family Hub, Derby Street",
        "address": "Stanley Road Primary School grounds, Derby Street, Chadderton",
        "postcode": "OL9 7HX",
        "lat": 53.529183,
        "lng": -2.139893,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Family Hub",
    },
    "oldham-leisure": {
        "name": "Oldham Leisure Centre, Middleton Road",
        "address": "Middleton Road, Oldham",
        "postcode": "OL9 6AF",
        "lat": 53.541222,
        "lng": -2.119319,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Oldham Active",
    },
    "royton-leisure": {
        "name": "Royton Leisure Centre, Byron Street",
        "address": "Byron Street, Royton, Oldham",
        "postcode": "OL2 6QZ",
        "lat": 53.5673,
        "lng": -2.1206,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Oldham Active",
    },
    "saddleworth-leisure": {
        "name": "Saddleworth Pool and Leisure Centre, Uppermill",
        "address": "Station Road, Uppermill, Oldham",
        "postcode": "OL3 6HQ",
        "lat": 53.547754,
        "lng": -2.002978,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Oldham Active",
    },
    "chadderton-leisure": {
        "name": "Chadderton Wellbeing Centre, Burnley Street",
        "address": "Burnley Street, Chadderton, Oldham",
        "postcode": "OL9 0JW",
        "lat": 53.547625,
        "lng": -2.141568,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Shared leisure & library building; confirm activity-specific adjustments",
    },
    "radclyffe": {
        "name": "Radclyffe Athletics Centre, Hunt Lane",
        "address": "Hunt Lane, Chadderton, Oldham",
        "postcode": "OL9 0LS",
        "lat": 53.545345,
        "lng": -2.153633,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published per activity; confirm with Oldham Active",
    },
    "togs": {
        "name": "TOGS Mind, 19–25 Union Street",
        "address": "19–25 Union Street, Oldham",
        "postcode": "OL1 1HA",
        "lat": 53.539833,
        "lng": -2.115604,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published; confirm with TOGS Mind",
    },
    "medtia": {
        "name": "Medtia Place, 80 Union Street",
        "address": "80 Union Street, Oldham",
        "postcode": "OL1 1DJ",
        "lat": 53.540287,
        "lng": -2.110474,
        "coordSource": "Existing offer venue (postcode centroid)",
        "reusedExistingId": True,
        "physicalAccessibility": "Not published; confirm with Positive Steps",
    },
}

POSTCODE_TO_EXISTING_VENUE: dict[str, str] = {
    v["postcode"].replace(" ", "").upper(): vid for vid, v in EXISTING_VENUES.items()
}
# Extra aliases for shared buildings
NAME_ALIAS_TO_VENUE: dict[str, str] = {
    "oldham library": "oldham-library",
    "oldham library & lifelong learning centre": "oldham-library",
    "oldham library and lifelong learning centre": "oldham-library",
    "gallery oldham": "gallery-oldham",
    "chadderton library": "chadderton-leisure",
    "chadderton wellbeing centre": "chadderton-leisure",
    "royton town hall": "royton-town-hall",
    "royton library": "royton-town-hall",
    "honeywell centre": "medlock-family",
    "best start family hub — medlock vale": "medlock-family",
    "best start family hub - medlock vale": "medlock-family",
    "best start family hub — alexandra": "alexandra-family",
    "best start family hub - alexandra": "alexandra-family",
    "best start family hub — beever": "beever-family",
    "best start family hub - beever": "beever-family",
    "best start family hub — shaw and crompton": "shaw-family",
    "best start family hub - shaw and crompton": "shaw-family",
    "best start family hub — spring meadows": "spring-family",
    "best start family hub - spring meadows": "spring-family",
    "best start family hub — stanley road": "stanley-family",
    "best start family hub - stanley road": "stanley-family",
}


def fetch_text(url: str, timeout: int = 18) -> str:
    req = urllib.request.Request(
        url, headers={"User-Agent": "Mozilla/5.0 (compatible; OldhamYoungFutures/1.0)"}
    )
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", errors="replace")


def point_in_ring(lng: float, lat: float, ring: list[list[float]]) -> bool:
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if ((yi > lat) != (yj > lat)) and (lng < (xj - xi) * (lat - yi) / ((yj - yi) or 1e-12) + xi):
            inside = not inside
        j = i
    return inside


def point_in_geom(lng: float, lat: float, geom: dict[str, Any]) -> bool:
    gtype = geom.get("type")
    coords = geom.get("coordinates") or []
    if gtype == "Polygon":
        if not coords:
            return False
        if not point_in_ring(lng, lat, coords[0]):
            return False
        for hole in coords[1:]:
            if point_in_ring(lng, lat, hole):
                return False
        return True
    if gtype == "MultiPolygon":
        for poly in coords:
            if poly and point_in_ring(lng, lat, poly[0]):
                if not any(point_in_ring(lng, lat, h) for h in poly[1:]):
                    return True
    return False


def load_wards() -> list[dict[str, Any]]:
    with open(WARD_GEOJSON, "r", encoding="utf-8") as f:
        gj = json.load(f)
    out = []
    for feat in gj.get("features", []):
        props = feat.get("properties") or {}
        out.append(
            {
                "wardCode": props.get("ward_code") or props.get("WD24CD") or "",
                "wardName": props.get("ward_name") or props.get("WD24NM") or "",
                "geometry": feat.get("geometry") or {},
            }
        )
    return out


def assign_ward(lat: float, lng: float, wards: list[dict[str, Any]]) -> tuple[str, str, str]:
    for w in wards:
        if point_in_geom(lng, lat, w["geometry"]):
            wname = w["wardName"]
            dist = WARD_TO_DISTRICT.get(wname, "Oldham")
            return w["wardCode"], wname, dist
    return "E05015772", "Coldhurst", "West Oldham"


def geocode_postcode(postcode: str) -> tuple[float, float, str] | None:
    clean = postcode.strip().upper()
    if not clean:
        return None
    url = f"https://api.postcodes.io/postcodes/{urllib.parse.quote(clean)}"
    try:
        data = json.loads(fetch_text(url, timeout=10))
        if data.get("status") == 200 and data.get("result"):
            r = data["result"]
            return float(r["latitude"]), float(r["longitude"]), "postcodes.io UK postcode centroid"
    except Exception:
        pass
    return None


def strip_html(raw: str) -> str:
    txt = re.sub(r"<[^>]+>", " ", raw or "")
    txt = html.unescape(txt)
    return re.sub(r"\s+", " ", txt).strip()


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:48]


def parse_hhmm_to_sec(hhmm: str) -> int:
    h, m = hhmm.split(":")[:2]
    return int(h) * 3600 + int(m) * 60


def weekday_dates_in_window(weekday_idx: int) -> list[str]:
    """Monday=0 .. Sunday=6 within WINDOW_START..WINDOW_END."""
    d0 = dt.date.fromisoformat(WINDOW_START)
    d1 = dt.date.fromisoformat(WINDOW_END)
    out = []
    cur = d0
    while cur <= d1:
        if cur.weekday() == weekday_idx:
            out.append(cur.isoformat())
        cur += dt.timedelta(days=1)
    return out


DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def fetch_tribe_events(base_url: str, max_pages: int = 8) -> list[dict[str, Any]]:
    events: list[dict[str, Any]] = []
    for page in range(1, max_pages + 1):
        url = f"{base_url}?per_page=50&page={page}&start_date={WINDOW_START}&end_date=2026-12-14"
        try:
            data = json.loads(fetch_text(url, timeout=18))
        except Exception:
            break
        batch = data.get("events") or []
        if not batch:
            break
        events.extend(batch)
        if page >= int(data.get("total_pages") or 1):
            break
    return events


def main() -> None:
    wards = load_wards()
    venues: dict[str, dict[str, Any]] = {}

    # 1. Seed existing venues with ward join
    for vid, v in EXISTING_VENUES.items():
        wcode, wname, dist = assign_ward(v["lat"], v["lng"], wards)
        venues[vid] = {
            "venueId": vid,
            "name": v["name"],
            "address": v["address"],
            "postcode": v["postcode"],
            "lat": round(v["lat"], 6),
            "lng": round(v["lng"], 6),
            "coordSource": v["coordSource"],
            "reusedExistingId": True,
            "wardCode": wcode,
            "wardName": wname,
            "district": dist,
            "physicalAccessibility": v["physicalAccessibility"],
        }

    # Pre-register verified new library / cultural venues we expect from HLA & What's On
    # (will geocode live via postcodes.io if discovered or needed)
    geocode_cache: dict[str, tuple[float, float, str] | None] = {}

    def resolve_or_add_venue(vname: str, address: str, postcode: str) -> str | None:
        clean_name = strip_html(vname).strip()
        clean_pc = re.sub(r"\s+", " ", (postcode or "").strip().upper())
        pc_key = clean_pc.replace(" ", "")
        lower_name = clean_name.lower()

        if lower_name in NAME_ALIAS_TO_VENUE:
            target = NAME_ALIAS_TO_VENUE[lower_name]
            if target in venues:
                return target
        for alias, target in NAME_ALIAS_TO_VENUE.items():
            if alias in lower_name and target in venues:
                return target
        if pc_key and pc_key in POSTCODE_TO_EXISTING_VENUE:
            # Gallery Oldham shares OL1 1AL with Oldham Library — keep distinct only if Gallery Oldham
            if "gallery oldham" not in lower_name:
                return POSTCODE_TO_EXISTING_VENUE[pc_key]

        if not clean_name or not clean_pc:
            return None

        vid = slugify(clean_name)
        if vid in venues:
            return vid

        if clean_pc not in geocode_cache:
            geocode_cache[clean_pc] = geocode_postcode(clean_pc)
        geo = geocode_cache[clean_pc]
        if not geo:
            return None
        lat, lng, csrc = geo
        # Ensure coordinates are inside Greater Manchester / Oldham corridor
        if not (53.45 <= lat <= 53.65 and -2.25 <= lng <= -1.90):
            return None
        wcode, wname, dist = assign_ward(lat, lng, wards)
        venues[vid] = {
            "venueId": vid,
            "name": clean_name,
            "address": strip_html(address) or f"{clean_name}, Oldham",
            "postcode": clean_pc,
            "lat": round(lat, 6),
            "lng": round(lng, 6),
            "coordSource": csrc,
            "reusedExistingId": False,
            "wardCode": wcode,
            "wardName": wname,
            "district": dist,
            "physicalAccessibility": "Not published per activity; confirm with venue",
        }
        return vid

    activities: list[dict[str, Any]] = []
    occurrences: list[dict[str, Any]] = []
    discrepancies: list[dict[str, Any]] = []

    def add_weekly_activity(act: dict[str, Any], weekday_indices: list[int], start_hhmm: str, end_hhmm: str) -> None:
        activities.append(act)
        ssec = parse_hhmm_to_sec(start_hhmm)
        esec = parse_hhmm_to_sec(end_hhmm)
        for wd in weekday_indices:
            for dstr in weekday_dates_in_window(wd):
                is_exp = dstr < REFERENCE_TODAY
                occurrences.append(
                    {
                        "occurrenceId": f"{act['activityId']}--{dstr}--{start_hhmm.replace(':', '')}",
                        "activityId": act["activityId"],
                        "venueId": act["venueId"],
                        "date": dstr,
                        "dayOfWeek": DAY_NAMES[wd],
                        "startTime": start_hhmm,
                        "endTime": end_hhmm,
                        "startSec": ssec,
                        "endSec": esec,
                        "isExpired": is_exp,
                        "dateType": "recurring_weekly",
                        "occurrenceNote": act.get("holidaysAndExceptions") or "Weekly recurring schedule",
                    }
                )

    # =========================================================================
    # A. OLDHAM YOUTH SERVICES (verified live on oldham.gov.uk/homepage/1581/oldham_youth_services)
    # =========================================================================
    OYS_URL = "https://www.oldham.gov.uk/homepage/1581/oldham_youth_services"
    oys_weekly = [
        ("oys-royton-youth-club", "royton-town-hall", "Royton Youth Club", "Youth club", [0], "18:00", "20:00", "Open access youth club for young people aged 11–18 (up to 25 with SEND)."),
        ("oys-shaw-youth-club", "shaw-youth", "Shaw Youth Club", "Youth club", [1], "18:00", "20:00", "Open access youth club for young people aged 11–18 (up to 25 with SEND)."),
        ("oys-alt-youth-club", "alt-cafe", "Alt Youth Club", "Youth club", [2], "18:00", "20:00", "Open access youth club at Alt Community Café for ages 11–18 (up to 25 with SEND)."),
        ("oys-the-hub", "roc-academy", "The Hub (Royton & Crompton Academy)", "Youth club", [2], "15:00", "16:30", "After-school youth session at E-ACT Royton & Crompton Academy; confirm pupil access rules with Oldham Youth Service."),
        ("oys-hathershaw-sports", "broadfield", "Hathershaw Sports Session", "Sport & active", [3], "15:30", "17:30", "After-school sports session at Broadfield Primary School for ages 11–18 (up to 25 with SEND)."),
        ("oys-limeside-youth-club", "park-hub", "Limeside Youth Club", "Youth club", [3], "18:00", "20:00", "Open access evening youth club at The Park Community Hub for ages 11–18 (up to 25 with SEND)."),
        ("oys-failsworth-muga", "failsworth-campus", "Failsworth Youth Session (School MUGA)", "Sport & active", [4], "18:00", "20:00", "Evening MUGA sports and youth session at Failsworth campus for ages 11–18 (up to 25 with SEND)."),
        ("oys-sholver-youth-club", "sholver-centre", "Sholver Youth Club", "Youth club", [4], "18:30", "20:30", "Evening open access youth club at Sholver Community Centre for ages 11–18 (up to 25 with SEND)."),
    ]
    for aid, vid, aname, cat, wds, st, en, notes in oys_weekly:
        add_weekly_activity(
            {
                "activityId": aid,
                "serviceId": "svc-oldham-youth-service",
                "existingOfferId": aid,
                "venueId": vid,
                "activityName": aname,
                "category": cat,
                "provider": "Oldham Youth Service",
                "audienceType": "young_people",
                "minAge": 11,
                "maxAge": 18,
                "maxAgeWithAdditionalNeeds": 25,
                "additionalEligibility": "Ages 11–18 (up to 25 with additional needs / SEND where stated by Oldham Youth Service)",
                "scheduleStatus": "confirmed_weekly",
                "dayOfWeek": ", ".join(DAY_NAMES[w] for w in wds),
                "startTime": st,
                "endTime": en,
                "recurrence": "Weekly",
                "validDates": "Published ongoing weekly programme",
                "termTimeOnly": "unknown",
                "holidaysAndExceptions": "Term-time and school holiday exceptions not published; confirm with Oldham Youth Service",
                "isFree": "yes",
                "sessionCharge": "Free",
                "compulsoryMembershipFee": "None",
                "concessions": "Free open access",
                "accessMode": "open_access",
                "bookingOrReferralNotes": notes,
                "physicalAccessibility": venues[vid]["physicalAccessibility"],
                "sourceName": "Oldham Youth Services",
                "sourceUrl": OYS_URL,
                "dateChecked": CHECKED_DATE,
                "verificationStatus": "verified_primary",
                "sourceDiscrepancyNote": "",
            },
            wds,
            st,
            en,
        )

    # Targeted Oldham Youth Voice & Safeguarding-withheld groups (unconfirmed / withheld — NEVER invent pins!)
    oys_unconfirmed = [
        ("oys-youth-council", "", "Oldham Youth Council", "Youth voice & targeted", 11, 21, 25, "Elected youth voice body for young people aged 11–21 living, working or educated in Oldham.", "unconfirmed_schedule", "referral_required", "Contact Oldham Youth Service to apply or join meetings; dates & venue confirmed to members."),
        ("oys-barrier-breakers", "", "Barrier Breakers (SEND Youth Forum)", "Youth voice & targeted", 11, 25, 25, "Published SEND youth voice forum for young people with SEND aged 11–25.", "unconfirmed_schedule", "referral_required", "Contact Oldham Youth Service; meeting times and venue confirmed directly with participants."),
        ("oys-cicc", "", "Children in Care Council (CiCC)", "Youth voice & targeted", 11, 21, 25, "Care-experienced young people in Oldham.", "venue_withheld", "referral_required", "Safeguarding-protected group; venue withheld from public map. Access via social worker or Oldham Youth Service."),
        ("oys-lgbt-youth-group", "", "Oldham LGBT+ Youth Group", "Youth voice & targeted", 13, 19, 25, "LGBT+ young people aged 13–19 (up to 25 with SEND).", "venue_withheld", "referral_required", "Venue intentionally withheld for young people's safety. Contact Oldham Youth Service before attending."),
    ]
    for aid, vid, aname, cat, mn, mx, mxs, elig, st_status, amode, notes in oys_unconfirmed:
        activities.append(
            {
                "activityId": aid,
                "serviceId": "svc-oldham-youth-service",
                "existingOfferId": "",
                "venueId": vid,
                "activityName": aname,
                "category": cat,
                "provider": "Oldham Youth Service",
                "audienceType": "young_people",
                "minAge": mn,
                "maxAge": mx,
                "maxAgeWithAdditionalNeeds": mxs,
                "additionalEligibility": elig,
                "scheduleStatus": st_status,
                "dayOfWeek": "",
                "startTime": "",
                "endTime": "",
                "recurrence": "Contact provider",
                "validDates": "Ongoing",
                "termTimeOnly": "unknown",
                "holidaysAndExceptions": "Confirmed directly with registered participants",
                "isFree": "yes",
                "sessionCharge": "Free",
                "compulsoryMembershipFee": "None",
                "concessions": "Free",
                "accessMode": amode,
                "bookingOrReferralNotes": notes,
                "physicalAccessibility": "Confirm directly with Oldham Youth Service",
                "sourceName": "Oldham Youth Services",
                "sourceUrl": OYS_URL,
                "dateChecked": CHECKED_DATE,
                "verificationStatus": "verified_primary",
                "sourceDiscrepancyNote": "Safeguarding-withheld or contact-first meeting schedule; excluded from map pins and routing.",
            }
        )

    # =========================================================================
    # B. MAHDLO YOUTH ZONE & OLDHAM THEATRE WORKSHOP AT MAHDLO
    # =========================================================================
    MAHDLO_URL = "https://www.mahdloyz.org/whats-on/opening-times/"
    OTW_URL = "https://www.mahdloyz.org/oldham-theatre-workshop-at-mahdlo/"

    # Junior Zone (ages 8–12): Tue 16:00-19:00, Thu 16:00-19:00, Sat 10:00-13:00
    add_weekly_activity(
        {
            "activityId": "mahdlo-junior-zone-midweek",
            "serviceId": "svc-mahdlo-youth-zone",
            "existingOfferId": "mahdlo-zones",
            "venueId": "mahdlo",
            "activityName": "Mahdlo Junior Zone (Midweek)",
            "category": "Youth club",
            "provider": "Mahdlo Youth Zone",
            "audienceType": "young_people",
            "minAge": 8,
            "maxAge": 12,
            "maxAgeWithAdditionalNeeds": None,
            "additionalEligibility": "Ages 8–12; annual Mahdlo membership required",
            "scheduleStatus": "confirmed_weekly",
            "dayOfWeek": "Tuesday, Thursday",
            "startTime": "16:00",
            "endTime": "19:00",
            "recurrence": "Weekly (Tue & Thu)",
            "validDates": "Year-round published schedule",
            "termTimeOnly": "no",
            "holidaysAndExceptions": "Holiday Camp hours may vary during school holidays; confirm with Mahdlo",
            "isFree": "no",
            "sessionCharge": "50p per visit",
            "compulsoryMembershipFee": "£5 annual membership",
            "concessions": "Free/subsidised membership bursaries available via Mahdlo on request",
            "accessMode": "membership_required",
            "bookingOrReferralNotes": "Annual £5 membership + 50p entry per session; sign up online or at reception.",
            "physicalAccessibility": venues["mahdlo"]["physicalAccessibility"],
            "sourceName": "Mahdlo Youth Zone (secondary verified)",
            "sourceUrl": MAHDLO_URL,
            "dateChecked": CHECKED_DATE,
            "verificationStatus": "verified_secondary_search",
            "sourceDiscrepancyNote": "mahdloyz.org returned HTTP 403 to direct automated fetch; session hours corroborated from existing verified record and indexed provider listings.",
        },
        [1, 3],
        "16:00",
        "19:00",
    )
    add_weekly_activity(
        {
            "activityId": "mahdlo-junior-zone-sat",
            "serviceId": "svc-mahdlo-youth-zone",
            "existingOfferId": "mahdlo-zones",
            "venueId": "mahdlo",
            "activityName": "Mahdlo Junior Zone (Saturday)",
            "category": "Youth club",
            "provider": "Mahdlo Youth Zone",
            "audienceType": "young_people",
            "minAge": 8,
            "maxAge": 12,
            "maxAgeWithAdditionalNeeds": None,
            "additionalEligibility": "Ages 8–12; annual Mahdlo membership required",
            "scheduleStatus": "confirmed_weekly",
            "dayOfWeek": "Saturday",
            "startTime": "10:00",
            "endTime": "13:00",
            "recurrence": "Weekly (Sat)",
            "validDates": "Year-round published schedule",
            "termTimeOnly": "no",
            "holidaysAndExceptions": "Check bank holiday closures with Mahdlo",
            "isFree": "no",
            "sessionCharge": "50p per visit",
            "compulsoryMembershipFee": "£5 annual membership",
            "concessions": "Free/subsidised membership bursaries available via Mahdlo on request",
            "accessMode": "membership_required",
            "bookingOrReferralNotes": "Annual £5 membership + 50p entry per session.",
            "physicalAccessibility": venues["mahdlo"]["physicalAccessibility"],
            "sourceName": "Mahdlo Youth Zone (secondary verified)",
            "sourceUrl": MAHDLO_URL,
            "dateChecked": CHECKED_DATE,
            "verificationStatus": "verified_secondary_search",
            "sourceDiscrepancyNote": "mahdloyz.org returned HTTP 403 to direct automated fetch; corroborated via existing verified record and indexed provider pages.",
        },
        [5],
        "10:00",
        "13:00",
    )

    # Senior Zone (ages 13–19, up to 25 SEND): Mon/Wed/Sat 18:30-21:30, Fri 18:30-22:00
    add_weekly_activity(
        {
            "activityId": "mahdlo-senior-zone-mon-wed-sat",
            "serviceId": "svc-mahdlo-youth-zone",
            "existingOfferId": "mahdlo-zones",
            "venueId": "mahdlo",
            "activityName": "Mahdlo Senior Zone (Mon, Wed & Sat)",
            "category": "Youth club",
            "provider": "Mahdlo Youth Zone",
            "audienceType": "young_people",
            "minAge": 13,
            "maxAge": 19,
            "maxAgeWithAdditionalNeeds": 25,
            "additionalEligibility": "Ages 13–19 (up to 25 with additional needs); annual Mahdlo membership required",
            "scheduleStatus": "confirmed_weekly",
            "dayOfWeek": "Monday, Wednesday, Saturday",
            "startTime": "18:30",
            "endTime": "21:30",
            "recurrence": "Weekly (Mon, Wed, Sat)",
            "validDates": "Year-round published schedule",
            "termTimeOnly": "no",
            "holidaysAndExceptions": "Check bank holiday closures with Mahdlo",
            "isFree": "no",
            "sessionCharge": "50p per visit",
            "compulsoryMembershipFee": "£5 annual membership",
            "concessions": "Free/subsidised membership bursaries available via Mahdlo on request",
            "accessMode": "membership_required",
            "bookingOrReferralNotes": "Annual £5 membership + 50p entry per session.",
            "physicalAccessibility": venues["mahdlo"]["physicalAccessibility"],
            "sourceName": "Mahdlo Youth Zone (secondary verified)",
            "sourceUrl": MAHDLO_URL,
            "dateChecked": CHECKED_DATE,
            "verificationStatus": "verified_secondary_search",
            "sourceDiscrepancyNote": "mahdloyz.org returned HTTP 403 to direct automated fetch; corroborated via indexed provider pages.",
        },
        [0, 2, 5],
        "18:30",
        "21:30",
    )
    add_weekly_activity(
        {
            "activityId": "mahdlo-senior-zone-fri",
            "serviceId": "svc-mahdlo-youth-zone",
            "existingOfferId": "mahdlo-zones",
            "venueId": "mahdlo",
            "activityName": "Mahdlo Senior Zone (Friday Late)",
            "category": "Youth club",
            "provider": "Mahdlo Youth Zone",
            "audienceType": "young_people",
            "minAge": 13,
            "maxAge": 19,
            "maxAgeWithAdditionalNeeds": 25,
            "additionalEligibility": "Ages 13–19 (up to 25 with additional needs); annual Mahdlo membership required",
            "scheduleStatus": "confirmed_weekly",
            "dayOfWeek": "Friday",
            "startTime": "18:30",
            "endTime": "22:00",
            "recurrence": "Weekly (Fri)",
            "validDates": "Year-round published schedule",
            "termTimeOnly": "no",
            "holidaysAndExceptions": "Late 22:00 finish — check return bus availability by ward",
            "isFree": "no",
            "sessionCharge": "50p per visit",
            "compulsoryMembershipFee": "£5 annual membership",
            "concessions": "Free/subsidised membership bursaries available via Mahdlo on request",
            "accessMode": "membership_required",
            "bookingOrReferralNotes": "Annual £5 membership + 50p entry per session.",
            "physicalAccessibility": venues["mahdlo"]["physicalAccessibility"],
            "sourceName": "Mahdlo Youth Zone (secondary verified)",
            "sourceUrl": MAHDLO_URL,
            "dateChecked": CHECKED_DATE,
            "verificationStatus": "verified_secondary_search",
            "sourceDiscrepancyNote": "mahdloyz.org returned HTTP 403 to direct automated fetch; corroborated via indexed provider pages.",
        },
        [4],
        "18:30",
        "22:00",
    )

    # Family Zone (Sunday 10:00-13:00)
    add_weekly_activity(
        {
            "activityId": "mahdlo-family-zone-sun",
            "serviceId": "svc-mahdlo-youth-zone",
            "existingOfferId": "mahdlo-zones",
            "venueId": "mahdlo",
            "activityName": "Mahdlo Family Zone (Sunday)",
            "category": "Young parents & family",
            "provider": "Mahdlo Youth Zone",
            "audienceType": "children_families",
            "minAge": 0,
            "maxAge": 19,
            "maxAgeWithAdditionalNeeds": 25,
            "additionalEligibility": "Families with children & young people (including under-8s accompanied by parent/carer)",
            "scheduleStatus": "confirmed_weekly",
            "dayOfWeek": "Sunday",
            "startTime": "10:00",
            "endTime": "13:00",
            "recurrence": "Weekly (Sun)",
            "validDates": "Published Sunday session",
            "termTimeOnly": "no",
            "holidaysAndExceptions": "Confirm holiday openings with Mahdlo",
            "isFree": "no",
            "sessionCharge": "£1 per person (confirm current rate with Mahdlo)",
            "compulsoryMembershipFee": "None for Family Zone",
            "concessions": "Not published",
            "accessMode": "open_access",
            "bookingOrReferralNotes": "Drop-in Sunday family session; confirm current entry charge with Mahdlo.",
            "physicalAccessibility": venues["mahdlo"]["physicalAccessibility"],
            "sourceName": "Mahdlo Youth Zone (secondary verified)",
            "sourceUrl": MAHDLO_URL,
            "dateChecked": CHECKED_DATE,
            "verificationStatus": "verified_secondary_search",
            "sourceDiscrepancyNote": "mahdloyz.org returned HTTP 403 to direct automated fetch; corroborated via indexed provider pages.",
        },
        [6],
        "10:00",
        "13:00",
    )

    # OTW at Mahdlo autumn courses (11 weeks from 28/29 Sep 2026 -> runs through 7/8 Dec 2026!)
    otw_courses = [
        ("mahdlo-otw-create-company", "Create as a Company (OTW at Mahdlo)", [0], "16:30", "18:30", 11, 19, None, "Ages 11+; separately booked 11-week autumn course"),
        ("mahdlo-otw-performance-lab", "Performance Lab (OTW at Mahdlo)", [0], "19:00", "21:00", 13, 19, 25, "Ages 13–19 (up to 25 with a disability); separately booked 11-week autumn course"),
        ("mahdlo-otw-show-makers", "Mahdlo Show Makers (OTW at Mahdlo)", [1], "17:30", "19:30", 8, 13, None, "Ages 8–13; separately booked 11-week autumn course"),
    ]
    for aid, aname, wds, st, en, mn, mx, mxs, elig in otw_courses:
        add_weekly_activity(
            {
                "activityId": aid,
                "serviceId": "svc-otw-mahdlo",
                "existingOfferId": aid,
                "venueId": "mahdlo",
                "activityName": aname,
                "category": "Arts & culture",
                "provider": "Oldham Theatre Workshop & Mahdlo",
                "audienceType": "young_people",
                "minAge": mn,
                "maxAge": mx,
                "maxAgeWithAdditionalNeeds": mxs,
                "additionalEligibility": elig,
                "scheduleStatus": "confirmed_weekly",
                "dayOfWeek": DAY_NAMES[wds[0]],
                "startTime": st,
                "endTime": en,
                "recurrence": "Weekly (11-week autumn course)",
                "validDates": "28 Sep 2026 – 8 Dec 2026",
                "termTimeOnly": "yes",
                "holidaysAndExceptions": "11-week autumn course; half-term breaks to confirm with provider",
                "isFree": "no",
                "sessionCharge": "£5 for the full 11-week course",
                "compulsoryMembershipFee": "Check if Mahdlo membership required alongside course fee",
                "concessions": "Not published",
                "accessMode": "booking_required",
                "bookingOrReferralNotes": "Separately booked in advance via Oldham Theatre Workshop / Mahdlo programme page.",
                "physicalAccessibility": venues["mahdlo"]["physicalAccessibility"],
                "sourceName": "Oldham Theatre Workshop at Mahdlo",
                "sourceUrl": OTW_URL,
                "dateChecked": CHECKED_DATE,
                "verificationStatus": "verified_secondary_search",
                "sourceDiscrepancyNote": "Carried forward from existing verified offer record (checked 26 Nov 2026); mahdloyz.org returned HTTP 403 on live re-fetch.",
            },
            wds,
            st,
            en,
        )

    # Mahdlo Unconfirmed targeted sessions (HTTP 403 blocked exact schedule re-verification)
    for aid, aname, elig in [
        ("mahdlo-ability-zone", "Mahdlo Ability / Inclusion Zone (SEND)", "Published SEND-specific offer for young people with additional needs up to age 25; exact session slot requires provider confirmation."),
        ("mahdlo-girls-zone", "Mahdlo Girls Zone", "Girls & young women session at Mahdlo; exact current day/time requires provider confirmation."),
    ]:
        activities.append(
            {
                "activityId": aid,
                "serviceId": "svc-mahdlo-youth-zone",
                "existingOfferId": "mahdlo-zones",
                "venueId": "mahdlo",
                "activityName": aname,
                "category": "Youth voice & targeted",
                "provider": "Mahdlo Youth Zone",
                "audienceType": "young_people",
                "minAge": 8,
                "maxAge": 19,
                "maxAgeWithAdditionalNeeds": 25,
                "additionalEligibility": elig,
                "scheduleStatus": "unconfirmed_schedule",
                "dayOfWeek": "",
                "startTime": "",
                "endTime": "",
                "recurrence": "Unconfirmed",
                "validDates": "Confirm with Mahdlo",
                "termTimeOnly": "unknown",
                "holidaysAndExceptions": "Not confirmed (website HTTP 403)",
                "isFree": "no",
                "sessionCharge": "50p per visit (to confirm)",
                "compulsoryMembershipFee": "£5 annual membership",
                "concessions": "Bursaries available on request",
                "accessMode": "membership_required",
                "bookingOrReferralNotes": "Direct page returned HTTP 403; confirm current timetable directly with Mahdlo before routing.",
                "physicalAccessibility": venues["mahdlo"]["physicalAccessibility"],
                "sourceName": "Mahdlo Youth Zone",
                "sourceUrl": MAHDLO_URL,
                "dateChecked": CHECKED_DATE,
                "verificationStatus": "unconfirmed_blocked",
                "sourceDiscrepancyNote": "mahdloyz.org returned HTTP 403; kept outside timed results until confirmed.",
            }
        )

    # TOGS Mind Take 5 Thursday Assessment Drop-in (ages 8–18, Thu 15:00–19:00 arrival)
    add_weekly_activity(
        {
            "activityId": "togs-take-5-thu-dropin",
            "serviceId": "svc-togs-take-5",
            "existingOfferId": "togs-take-5",
            "venueId": "togs",
            "activityName": "Take 5 Wellbeing Hub – Assessment Drop-In",
            "category": "Wellbeing & support",
            "provider": "TOGS Mind",
            "audienceType": "young_people",
            "minAge": 8,
            "maxAge": 18,
            "maxAgeWithAdditionalNeeds": None,
            "additionalEligibility": "Ages 8–18; under-13s must be accompanied by an adult at drop-in",
            "scheduleStatus": "confirmed_weekly",
            "dayOfWeek": "Thursday",
            "startTime": "15:00",
            "endTime": "19:00",
            "recurrence": "Weekly (Thursday drop-in)",
            "validDates": "Published weekly assessment drop-in",
            "termTimeOnly": "unknown",
            "holidaysAndExceptions": "Hub open Mon–Thu 15:00–20:00; assessment drop-in runs Thursday (arrive by 19:00). Holiday changes to confirm.",
            "isFree": "yes",
            "sessionCharge": "Free (NHS/VCSE wellbeing hub; confirm any workshop charges)",
            "compulsoryMembershipFee": "None",
            "concessions": "Free",
            "accessMode": "open_access",
            "bookingOrReferralNotes": "Start with Thursday assessment drop-in (arrive by 19:00); follow-up sessions Mon–Thu 15:00–20:00.",
            "physicalAccessibility": venues["togs"]["physicalAccessibility"],
            "sourceName": "TOGS Mind – Take 5",
            "sourceUrl": "https://www.togsmind.org/youth-in-mind/take-5/",
            "dateChecked": CHECKED_DATE,
            "verificationStatus": "verified_primary",
            "sourceDiscrepancyNote": "Mon–Thu 15:00–20:00 are hub opening hours; only the published Thursday assessment drop-in (by 19:00) is routed as a timed open-access session.",
        },
        [3],
        "15:00",
        "19:00",
    )

    # =========================================================================
    # C. UNCONFIRMED PROVIDER TIMETABLES (Oldham Active, Family Hub 11–19, Positive Steps, HAF)
    # =========================================================================
    for vid, offer_id, name in [
        ("oldham-leisure", "oa-oldham-leisure", "Oldham Active Junior Gym, Swim & Fitness – Oldham Leisure Centre"),
        ("royton-leisure", "oa-royton-leisure", "Oldham Active Junior Gym, Swim & Fitness – Royton Leisure Centre"),
        ("saddleworth-leisure", "oa-saddleworth-leisure", "Oldham Active Junior Gym, Swim & Fitness – Saddleworth Pool"),
        ("chadderton-leisure", "oa-chadderton-leisure", "Oldham Active Junior Gym, Swim & Fitness – Chadderton Wellbeing Centre"),
        ("failsworth-campus", "oa-failsworth-campus", "Oldham Active Junior Gym, Swim & Fitness – Failsworth Sports Centre"),
        ("radclyffe", "oa-radclyffe", "Radclyffe Athletics Track & Field Club Sessions"),
    ]:
        activities.append(
            {
                "activityId": f"unconf-{offer_id}",
                "serviceId": "svc-oldham-active",
                "existingOfferId": offer_id,
                "venueId": vid,
                "activityName": name,
                "category": "Sport & active",
                "provider": "Oldham Active",
                "audienceType": "young_people",
                "minAge": 13 if offer_id != "oa-radclyffe" else None,
                "maxAge": 18 if offer_id != "oa-radclyffe" else None,
                "maxAgeWithAdditionalNeeds": None,
                "additionalEligibility": "Young-person membership ages 13–18 (under-16s require guardian induction)" if offer_id != "oa-radclyffe" else "Session-specific athletics club rules",
                "scheduleStatus": "unconfirmed_schedule",
                "dayOfWeek": "",
                "startTime": "",
                "endTime": "",
                "recurrence": "Check Oldham Active timetable",
                "validDates": "Requires live leisure timetable feed",
                "termTimeOnly": "unknown",
                "holidaysAndExceptions": "Centre opening hours are NOT treated as junior activity slots",
                "isFree": "no" if offer_id != "oa-radclyffe" else "unknown",
                "sessionCharge": "Pay-as-you-go or included in membership",
                "compulsoryMembershipFee": "From £19/month young-person membership" if offer_id != "oa-radclyffe" else "Not published",
                "concessions": "Not published",
                "accessMode": "membership_required" if offer_id != "oa-radclyffe" else "to_confirm",
                "bookingOrReferralNotes": "Book via Oldham Active app/portal; junior gym induction required. Excluded from gap-map routing until session-level timetable slots are supplied.",
                "physicalAccessibility": venues[vid]["physicalAccessibility"],
                "sourceName": "Oldham Active",
                "sourceUrl": "https://www.oldhamactive.co.uk/memberships/young-person-gym-membership-oldham/",
                "dateChecked": CHECKED_DATE,
                "verificationStatus": "verified_primary",
                "sourceDiscrepancyNote": "Building opening hours intentionally excluded from timed sessions.",
            }
        )

    activities.extend(
        [
            {
                "activityId": "unconf-family-hubs-11-19",
                "serviceId": "svc-family-hubs",
                "existingOfferId": "fh-oldham-library",
                "venueId": "oldham-library",
                "activityName": "Best Start Family Hubs – 11–19 (up to 25 SEND) Advice & Youth Offer",
                "category": "Wellbeing & support",
                "provider": "Oldham Best Start Family Hubs",
                "audienceType": "young_people",
                "minAge": 11,
                "maxAge": 19,
                "maxAgeWithAdditionalNeeds": 25,
                "additionalEligibility": "Programme remit covers 0–19 (up to 25 with SEND), though published hub calendars predominantly list under-5 / maternity sessions",
                "scheduleStatus": "unconfirmed_schedule",
                "dayOfWeek": "",
                "startTime": "",
                "endTime": "",
                "recurrence": "By appointment / local hub schedule",
                "validDates": "Ongoing",
                "termTimeOnly": "unknown",
                "holidaysAndExceptions": "Hub opening hours (Mon–Fri 09:00–17:00) are not youth activity sessions",
                "isFree": "yes",
                "sessionCharge": "Free",
                "compulsoryMembershipFee": "None",
                "concessions": "Free",
                "accessMode": "to_confirm",
                "bookingOrReferralNotes": "Contact Best Start Family Hubs across all 7 Oldham hubs for 11–19 youth sessions.",
                "physicalAccessibility": venues["oldham-library"]["physicalAccessibility"],
                "sourceName": "Oldham Best Start Family Hubs",
                "sourceUrl": "https://familyhubs.oldham.gov.uk/activities-and-events/",
                "dateChecked": CHECKED_DATE,
                "verificationStatus": "verified_primary",
                "sourceDiscrepancyNote": "Published Family Hub calendar entries are predominantly under-5s; 11–19 youth sessions kept unconfirmed.",
            },
            {
                "activityId": "unconf-positive-steps-careers",
                "serviceId": "svc-positive-steps",
                "existingOfferId": "ps-careers",
                "venueId": "medtia",
                "activityName": "Positive Steps – Careers Guidance & Transition Support",
                "category": "Education & careers",
                "provider": "Positive Steps",
                "audienceType": "young_people",
                "minAge": 16,
                "maxAge": 18,
                "maxAgeWithAdditionalNeeds": 25,
                "additionalEligibility": "Young people aged 16–18 (up to 25 if NEET with an EHCP)",
                "scheduleStatus": "unconfirmed_schedule",
                "dayOfWeek": "",
                "startTime": "",
                "endTime": "",
                "recurrence": "Appointment-based",
                "validDates": "Year-round by appointment",
                "termTimeOnly": "no",
                "holidaysAndExceptions": "Appointment-only service; no fixed open-access group session time published",
                "isFree": "yes",
                "sessionCharge": "Free",
                "compulsoryMembershipFee": "None",
                "concessions": "Free",
                "accessMode": "booking_required",
                "bookingOrReferralNotes": "Contact Positive Steps at Medtia Place to arrange an appointment.",
                "physicalAccessibility": venues["medtia"]["physicalAccessibility"],
                "sourceName": "Positive Steps",
                "sourceUrl": "https://positive-steps.org.uk/services/career-guidance/",
                "dateChecked": CHECKED_DATE,
                "verificationStatus": "verified_primary",
                "sourceDiscrepancyNote": "",
            },
            {
                "activityId": "unconf-oldham-haf",
                "serviceId": "svc-oldham-haf",
                "existingOfferId": "",
                "venueId": "",
                "activityName": "Oldham Holiday Activities and Food (HAF) Programme",
                "category": "Youth club",
                "provider": "Oldham Council & HAF Providers",
                "audienceType": "young_people",
                "minAge": 5,
                "maxAge": 16,
                "maxAgeWithAdditionalNeeds": None,
                "additionalEligibility": "School-age children & young people eligible for benefit-related Free School Meals (school holidays only)",
                "scheduleStatus": "unconfirmed_schedule",
                "dayOfWeek": "",
                "startTime": "",
                "endTime": "",
                "recurrence": "School holidays (Easter, Summer, Winter)",
                "validDates": "Winter 2026 holiday dates published separately via HAF booking portal",
                "termTimeOnly": "no",
                "holidaysAndExceptions": "Runs during school holidays only; outside term-time weekly schedule",
                "isFree": "yes",
                "sessionCharge": "Free for eligible FSM pupils",
                "compulsoryMembershipFee": "None",
                "concessions": "Free places + meal for benefit-related FSM pupils",
                "accessMode": "booking_required",
                "bookingOrReferralNotes": "Requires HAF eligibility code / booking through Oldham Council HAF portal.",
                "physicalAccessibility": "Varies by holiday provider; confirm at booking",
                "sourceName": "Oldham Council – HAF",
                "sourceUrl": "https://www.oldham.gov.uk/a_to_z/service/541/holiday_activities_and_food_programme_haf",
                "dateChecked": CHECKED_DATE,
                "verificationStatus": "verified_primary",
                "sourceDiscrepancyNote": "Seasonal holiday provision; excluded from term-time gap map.",
            },
        ]
    )

    # =========================================================================
    # D. LIVE HARVEST: HLA & WHAT'S ON OLDHAM TRIBE EVENTS REST APIs
    # =========================================================================
    print("Fetching HLA and What's On Tribe Events REST APIs...")
    hla_raw = fetch_tribe_events("https://hla.oldham.gov.uk/wp-json/tribe/events/v1/events", max_pages=6)
    whatson_raw = fetch_tribe_events("https://whatson.oldham.gov.uk/wp-json/tribe/events/v1/events", max_pages=8)
    print(f"  Fetched {len(hla_raw)} HLA occurrences, {len(whatson_raw)} What's On occurrences")

    # Classify & filter live events rigorously:
    # - Exclude adult nightlife, pubs, bars, 18+ discos, adult-only business workshops
    # - Accurately separate young_people, young_parents, children_families, babies_under_5, all_ages
    EXCLUDE_KEYWORDS = [
        "nightlife", "cocktail", "pub quiz", "karaoke", "disco", "cabaret", "drag",
        "tavern", "fox & pine", "molino lounge", "old bank", "george tavern",
        "wreath making", "business", "dwp", "citizens advice", "knit", "natter",
        "reading group", "book club", "memory", "dementia", "over 50", "seniors",
        "silver", "coffee morning", "councillor", "surgery", "mp surgery",
        "brewing", "gin", "wine", "prosecco", "comedy night", "tribute",
        "orthoptic", "eye clinic", "development clinic", "developmental clinic",
        "weaning clinic", "midwife", "antenatal clinic", "health visitor clinic",
    ]

    # Explicit positive matching rules so we only ingest genuinely verified relevant activities
    def classify_tribe_event(ev: dict[str, Any], source_label: str) -> dict[str, Any] | None:
        title = strip_html(ev.get("title") or "")
        desc = strip_html(ev.get("description") or "")
        cats = [strip_html(c.get("name") or "") for c in (ev.get("categories") or [])]
        cats_l = " ".join(cats).lower()
        venue = ev.get("venue") if isinstance(ev.get("venue"), dict) else {}
        vname = strip_html(venue.get("venue") or "")
        vaddr = strip_html(venue.get("address") or "")
        vpc = (venue.get("zip") or "").strip()
        hay = f"{title} {vname} {cats_l}".lower()
        full_hay = f"{title} {desc} {cats_l}".lower()

        if not title or not vname:
            return None
        if any(bad in hay for bad in EXCLUDE_KEYWORDS):
            return None
        # Skip multi-day exhibitions / all-day listings that aren't timed sessions
        if ev.get("all_day"):
            return None
        sd = (ev.get("start_date") or "").strip()
        ed = (ev.get("end_date") or "").strip()
        if len(sd) < 16 or len(ed) < 16:
            return None
        sdate, stime = sd[:10], sd[11:16]
        edate, etime = ed[:10], ed[11:16]
        if sdate != edate:
            return None
        if not (WINDOW_START <= sdate <= WINDOW_END):
            return None
        ssec = parse_hhmm_to_sec(stime)
        esec = parse_hhmm_to_sec(etime)
        if esec <= ssec or (esec - ssec) > 6 * 3600:
            return None

        # Determine audience & category conservatively — never infer SEND suitability
        t_l = title.lower()
        audience: str | None = None
        category = "Creative & community"
        min_age: int | None = None
        max_age: int | None = None
        elig = ""

        # 1. Young parents / Dad Matters / expectant young parents
        if any(k in t_l for k in ("young parent", "young mum", "young dad", "dad matters", "bump", "expectant")):
            audience = "young_parents"
            category = "Young parents & family"
            elig = "Expectant or new parents / young parents (check hub eligibility)"
        # 2. Youth / Teen / Gaming / Lego / Code / Chess / Youth Theatre / Study / Young People
        elif any(k in t_l for k in (
            "game on", "gaming", "code club", "coding", "lego", "chess", "teen",
            "youth", "young people", "manga", "anime", "dungeons", "d&d", "pokemon",
            "homework", "study", "minecraft", "robotics", "maker", "music", "band",
            "drama", "theatre", "skate", "football", "basketball", "boxing", "art club",
            "craft club", "comic", "creative writing", "board game", "tabletop"
        )):
            audience = "young_people"
            if any(k in t_l for k in ("game on", "gaming", "code", "coding", "minecraft", "robotics")):
                category = "Gaming & digital"
            elif any(k in t_l for k in ("drama", "theatre", "art", "comic", "music", "creative", "manga")):
                category = "Arts & culture"
            elif any(k in t_l for k in ("homework", "study")):
                category = "Education & careers"
            elif any(k in t_l for k in ("football", "basketball", "skate", "boxing", "sport")):
                category = "Sport & active"
            else:
                category = "Creative & community"
        # 3. Babies & under-5s (strictly separated from young people!)
        elif any(k in t_l for k in (
            "baby", "bounce", "rhyme", "toddler", "under 5", "under-5", "under five",
            "storytime", "story time", "stay and play", "stay & play", "little", "mini",
            "sensory", "tiny", "pre-school", "preschool", "bumps", "bistro"
        )):
            audience = "babies_under_5"
            category = "Early years & babies"
            min_age, max_age = 0, 4
        # 4. Children & families (published children/families category on HLA/What's On)
        elif any(k in cats_l for k in ("children", "famil", "young")) or any(
            k in t_l for k in ("family", "children", "kids", "bedtime stories", "craft", "lantern", "panto", "santa", "christmas")
        ):
            # Exclude adult craft workshops if "adult" is explicitly in categories/title
            if "adult" in hay:
                return None
            audience = "children_families"
            category = "Arts & culture" if any(k in t_l for k in ("craft", "art", "story", "theatre", "music", "lantern")) else "Young parents & family"
        # 5. All-ages community library / wellbeing walks
        elif "all ages" in cats_l or "breathing with nature" in t_l or "digital" in t_l:
            if "adult" in hay:
                return None
            audience = "all_ages"
            category = "Wellbeing & support" if "wellbeing" in cats_l or "nature" in t_l else "Creative & community"
        else:
            return None

        # Extract published age numbers from description/title if explicitly stated
        m_range = re.search(r"(?:ages?|aged)\s+(\d{1,2})\s*(?:to|–|-)\s*(\d{1,2})", full_hay)
        m_plus = re.search(r"(?:ages?|aged)\s+(\d{1,2})\s*\+", full_hay)
        m_under = re.search(r"under\s+(\d{1,2})", full_hay)
        if m_range:
            min_age, max_age = int(m_range.group(1)), int(m_range.group(2))
        elif m_plus:
            min_age = int(m_plus.group(1))
        elif m_under and audience == "babies_under_5":
            min_age, max_age = 0, max(0, int(m_under.group(1)) - 1)

        # Refine young_people vs children_families when explicit ages are found
        if audience == "children_families" and min_age is not None and min_age >= 8:
            audience = "young_people"
        if audience == "young_people" and max_age is not None and max_age <= 5:
            audience = "babies_under_5"
            category = "Early years & babies"

        # Cost parsing
        raw_cost = strip_html(str(ev.get("cost") or "")).strip()
        if raw_cost.lower() in ("free", "£0", "£0.00", "0") or "free" in desc.lower():
            is_free = "yes"
            session_charge = "Free"
        elif raw_cost:
            is_free = "no"
            session_charge = raw_cost
        else:
            is_free = "unknown"
            session_charge = "Not published (check event listing)"

        # Access mode parsing
        if any(k in full_hay for k in ("book", "booking", "ticket", "eventbrite", "register", "reserve")):
            access_mode = "booking_required"
            access_notes = "Advance booking / tickets noted in published listing; check source link."
        elif any(k in full_hay for k in ("drop in", "drop-in", "no need to book", "just turn up", "no booking")):
            access_mode = "open_access"
            access_notes = "Published as drop-in / no booking required."
        else:
            access_mode = "to_confirm"
            access_notes = "Booking requirements not explicitly stated; check source listing."

        # Explicit published SEND mentions only (never inferred!)
        if any(k in full_hay for k in ("send", "autis", "relaxed session", "quiet session", "wheelchair", "accessible")):
            elig = (elig + "; " if elig else "") + "Published listing mentions accessibility or sensory note — see source link"

        vid = resolve_or_add_venue(vname, vaddr, vpc)
        if not vid:
            return None

        return {
            "title": title,
            "venueId": vid,
            "sourceLabel": source_label,
            "sourceUrl": (ev.get("url") or "").strip(),
            "date": sdate,
            "startTime": stime,
            "endTime": etime,
            "startSec": ssec,
            "endSec": esec,
            "audienceType": audience,
            "category": category,
            "minAge": min_age,
            "maxAge": max_age,
            "additionalEligibility": elig,
            "isFree": is_free,
            "sessionCharge": session_charge,
            "accessMode": access_mode,
            "bookingOrReferralNotes": access_notes,
            "provider": (
                "Oldham Best Start Family Hubs"
                if "family hub" in vname.lower() or "best start" in cats_l
                else "Oldham Libraries, Heritage & Arts"
                if source_label == "HLA" or "library" in vname.lower() or "gallery" in vname.lower()
                else "Oldham Council / Local Partner"
            ),
        }

    # Group deduplicated Tribe occurrences by (normalised title, venueId)
    # Prefer HLA over What's On when identical event appears on both feeds, and log discrepancy!
    grouped: dict[tuple[str, str], dict[str, Any]] = {}
    cross_feed_dups = 0
    for source_label, raw_list in [("HLA", hla_raw), ("What's On Oldham", whatson_raw)]:
        for ev in raw_list:
            parsed = classify_tribe_event(ev, source_label)
            if not parsed:
                continue
            norm_title = re.sub(r"[^a-z0-9]+", " ", parsed["title"].lower()).strip()
            gkey = (norm_title, parsed["venueId"])
            occ_key = (parsed["date"], parsed["startTime"], parsed["endTime"])
            if gkey not in grouped:
                grouped[gkey] = {
                    "meta": parsed,
                    "occurrences": {occ_key: parsed},
                    "sources": {source_label},
                }
            else:
                grouped[gkey]["sources"].add(source_label)
                if occ_key in grouped[gkey]["occurrences"]:
                    cross_feed_dups += 1
                else:
                    grouped[gkey]["occurrences"][occ_key] = parsed

    # Cap total Tribe activities to a crisp, balanced, high-signal set prioritizing young_people & young_parents
    # while preserving all distinct youth/family library clubs & representative Family Hub baby/under-5 groups
    priority_order = {
        "young_people": 0,
        "young_parents": 1,
        "children_families": 2,
        "all_ages": 3,
        "babies_under_5": 4,
    }
    sorted_groups = sorted(
        grouped.items(),
        key=lambda kv: (
            priority_order.get(kv[1]["meta"]["audienceType"], 9),
            -len(kv[1]["occurrences"]),
            kv[1]["meta"]["title"].lower(),
        ),
    )

    # Keep all young_people, young_parents, children_families, all_ages, and up to 13 babies_under_5 across distinct hubs
    kept_babies = 0
    kept_other = 0
    for (norm_t, vid), bundle in sorted_groups:
        m = bundle["meta"]
        aud = m["audienceType"]
        if aud == "babies_under_5":
            if kept_babies >= 13:
                continue
            kept_babies += 1
        elif aud in ("children_families", "all_ages"):
            if kept_other >= 12:
                continue
            kept_other += 1

        aid = f"pub-{slugify(m['title'])}-{vid}"[:64]
        occs_sorted = sorted(bundle["occurrences"].values(), key=lambda o: (o["date"], o["startSec"]))
        dates_list = [o["date"] for o in occs_sorted]
        days_unique = []
        for o in occs_sorted:
            dn = DAY_NAMES[dt.date.fromisoformat(o["date"]).weekday()]
            if dn not in days_unique:
                days_unique.append(dn)

        is_multi_source = len(bundle["sources"]) > 1
        activities.append(
            {
                "activityId": aid,
                "serviceId": f"svc-{slugify(m['provider'])}",
                "existingOfferId": "",
                "venueId": vid,
                "activityName": m["title"],
                "category": m["category"],
                "provider": m["provider"],
                "audienceType": aud,
                "minAge": m["minAge"],
                "maxAge": m["maxAge"],
                "maxAgeWithAdditionalNeeds": None,
                "additionalEligibility": m["additionalEligibility"],
                "scheduleStatus": "confirmed_dated",
                "dayOfWeek": ", ".join(days_unique),
                "startTime": occs_sorted[0]["startTime"],
                "endTime": occs_sorted[0]["endTime"],
                "recurrence": "Dated event" if len(occs_sorted) == 1 else f"{len(occs_sorted)} published dates in window",
                "validDates": f"{dates_list[0]} to {dates_list[-1]}" if len(dates_list) > 1 else dates_list[0],
                "termTimeOnly": "unknown",
                "holidaysAndExceptions": "Exact published dates from council calendar; check source link for future weeks",
                "isFree": m["isFree"],
                "sessionCharge": m["sessionCharge"],
                "compulsoryMembershipFee": "None",
                "concessions": "Not published",
                "accessMode": m["accessMode"],
                "bookingOrReferralNotes": m["bookingOrReferralNotes"],
                "physicalAccessibility": venues[vid]["physicalAccessibility"],
                "sourceName": "Oldham Libraries, Heritage & Arts" if m["sourceLabel"] == "HLA" else "What's On Oldham",
                "sourceUrl": m["sourceUrl"],
                "dateChecked": CHECKED_DATE,
                "verificationStatus": "verified_primary",
                "sourceDiscrepancyNote": "Listed on both HLA and What's On Oldham; deduplicated preferring HLA primary record." if is_multi_source else "",
            }
        )
        for o in occs_sorted:
            dstr = o["date"]
            dn = DAY_NAMES[dt.date.fromisoformat(dstr).weekday()]
            occurrences.append(
                {
                    "occurrenceId": f"{aid}--{dstr}--{o['startTime'].replace(':', '')}",
                    "activityId": aid,
                    "venueId": vid,
                    "date": dstr,
                    "dayOfWeek": dn,
                    "startTime": o["startTime"],
                    "endTime": o["endTime"],
                    "startSec": o["startSec"],
                    "endSec": o["endSec"],
                    "isExpired": dstr < REFERENCE_TODAY,
                    "dateType": "dated_published",
                    "occurrenceNote": f"Published on {o['sourceLabel']}",
                }
            )

    # Keep only venues actually referenced by at least one activity (plus all core reused youth/family/leisure hubs)
    referenced_vids = {a["venueId"] for a in activities if a["venueId"]}
    used_venues = [v for vid, v in venues.items() if vid in referenced_vids]
    used_venues.sort(key=lambda v: (not v["reusedExistingId"], v["name"].lower()))

    # Discrepancy & Reconciliation Audit Log
    discrepancies.extend(
        [
            {
                "discrepancyId": "disc-mahdlo-403",
                "topic": "Mahdlo Youth Zone direct website HTTP 403",
                "sourcesCompared": "mahdloyz.org/whats-on/opening-times/ vs existingOfferData.ts & indexed provider snippets",
                "resolution": "Corroborated Junior Zone, Senior Zone, Family Zone and OTW course times from existing verified records & indexed snippets (marked verified_secondary_search). Kept Ability/Inclusion Zone and Girls Zone as unconfirmed_schedule.",
            },
            {
                "discrepancyId": "disc-hla-whatson-dedup",
                "topic": f"Cross-posted HLA & What's On Oldham library/family listings ({cross_feed_dups} duplicate slots reconciled)",
                "sourcesCompared": "hla.oldham.gov.uk Tribe API vs whatson.oldham.gov.uk Tribe API",
                "resolution": "Deduplicated by normalised activity title, venue ID, date and start/end time, preferring HLA as primary library/arts source.",
            },
            {
                "discrepancyId": "disc-venue-id-reuse",
                "topic": "Shared buildings & alias reconciliation (Oldham Library, Chadderton Wellbeing Centre, Honeywell Centre / Medlock Vale, Royton Town Hall)",
                "sourcesCompared": "EXISTING_OFFER_VENUES vs Tribe Events venue records",
                "resolution": "Merged shared-building aliases onto existing venue IDs so venues and activities stay linked without duplicate map pins.",
            },
            {
                "discrepancyId": "disc-opening-hours-not-sessions",
                "topic": "Building opening hours excluded from timed activities",
                "sourcesCompared": "Best Start Family Hubs (Mon–Fri 09:00–17:00), Oldham Active centres, TOGS Mind Mon–Thu hub hours",
                "resolution": "Opening hours are never converted into routable activity sessions; only published timed sessions (e.g. Thursday Take 5 drop-in, dated Family Hub groups) are routed.",
            },
            {
                "discrepancyId": "disc-audience-separation",
                "topic": "Young people separated from babies/under-5s and adult nightlife",
                "sourcesCompared": "What's On Oldham / Best Start Family Hubs mixed calendars",
                "resolution": "Adult pub/nightlife/business events excluded. Babies/under-5s tagged babies_under_5; expectant/young parent support retained with young_parents label.",
            },
            {
                "discrepancyId": "disc-safeguarding-withheld",
                "topic": "Safeguarding-withheld youth group locations",
                "sourcesCompared": "Oldham Youth Services (Children in Care Council, LGBT+ Youth Group)",
                "resolution": "Retained in unconfirmed/contact-first list with scheduleStatus=venue_withheld; never assigned guessed coordinates or map pins.",
            },
            {
                "discrepancyId": "disc-send-non-inference",
                "topic": "No inferred SEND suitability",
                "sourcesCompared": "General venue inclusion statements vs explicit activity eligibility",
                "resolution": "SEND upper age limits (up to 25) applied only where explicitly published (Oldham Youth Services, Mahdlo Senior/Performance Lab, Positive Steps NEET EHCP).",
            },
            {
                "discrepancyId": "disc-expired-history",
                "topic": "Expired dated occurrences retained outside active weekly view",
                "sourcesCompared": f"Published calendar window {WINDOW_START}–{WINDOW_END} vs reference date {REFERENCE_TODAY}",
                "resolution": f"Occurrences before {REFERENCE_TODAY} flagged isExpired=true and shown only in the separate Historical / expired events drawer.",
            },
        ]
    )

    # Summary counts (strictly separating venues, activities, and session occurrences)
    confirmed_timed_acts = sum(1 for a in activities if a["scheduleStatus"] in ("confirmed_dated", "confirmed_weekly"))
    unconf_acts = sum(1 for a in activities if a["scheduleStatus"] in ("unconfirmed_schedule", "venue_withheld"))
    active_occs = sum(1 for o in occurrences if not o["isExpired"])
    expired_occs = sum(1 for o in occurrences if o["isExpired"])
    reused_count = sum(1 for v in used_venues if v["reusedExistingId"])
    new_count = sum(1 for v in used_venues if not v["reusedExistingId"])

    summary = {
        "distinctVenues": len(used_venues),
        "reusedExistingVenueIds": reused_count,
        "newVerifiedVenues": new_count,
        "distinctActivitiesTotal": len(activities),
        "confirmedTimedActivities": confirmed_timed_acts,
        "unconfirmedOrWithheldActivities": unconf_acts,
        "sessionOccurrencesTotal": len(occurrences),
        "activeSessionOccurrences": active_occs,
        "expiredHistoricalOccurrences": expired_occs,
        "discrepancyAuditRecords": len(discrepancies),
    }

    provider_bi_gaps = [
        "Session capacity, actual attendance/uptake, and waiting lists are not published on public council or VCSE calendars.",
        "Mahdlo Youth Zone direct site returned HTTP 403; Ability/Inclusion Zone and Girls Zone exact times require direct provider confirmation.",
        "Oldham Active leisure centres publish building hours and membership pricing (£19/mo) but not machine-readable junior gym/swim session slots.",
        "Best Start Family Hub public calendars predominantly list under-5 and maternity clinics; 11–19 youth sessions require hub-level BI input.",
        "Term-time vs school-holiday exceptions (including Winter HAF venues and bank holiday closures) are incomplete across Oldham Youth Services and community providers.",
        "Physical accessibility details (step-free access, accessible toilets, Changing Places, sensory spaces) are not systematically published per activity.",
        "Grassroots voluntary, faith, sports club, and school-based after-school clubs not listed on council feeds are missing — absence of a listing does not prove no local provision exists.",
    ]

    # =========================================================================
    # E. WRITE REUSABLE CSV & JSON EXPORTS IN /public/data/activities-access/
    # =========================================================================
    OUT_PUBLIC.mkdir(parents=True, exist_ok=True)

    def write_csv(path: Path, fieldnames: list[str], rows: list[dict[str, Any]]) -> None:
        with open(path, "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, fieldnames=fieldnames)
            w.writeheader()
            for r in rows:
                w.writerow({k: r.get(k, "") for k in fieldnames})

    write_csv(
        OUT_PUBLIC / "oldham-activity-venues.csv",
        [
            "venueId", "name", "address", "postcode", "lat", "lng",
            "coordSource", "reusedExistingId", "wardCode", "wardName",
            "district", "physicalAccessibility",
        ],
        used_venues,
    )
    write_csv(
        OUT_PUBLIC / "oldham-activities.csv",
        [
            "activityId", "serviceId", "existingOfferId", "venueId", "activityName",
            "category", "provider", "audienceType", "minAge", "maxAge",
            "maxAgeWithAdditionalNeeds", "additionalEligibility", "scheduleStatus",
            "dayOfWeek", "startTime", "endTime", "recurrence", "validDates",
            "termTimeOnly", "holidaysAndExceptions", "isFree", "sessionCharge",
            "compulsoryMembershipFee", "concessions", "accessMode",
            "bookingOrReferralNotes", "physicalAccessibility", "sourceName",
            "sourceUrl", "dateChecked", "verificationStatus", "sourceDiscrepancyNote",
        ],
        activities,
    )
    write_csv(
        OUT_PUBLIC / "oldham-session-occurrences.csv",
        [
            "occurrenceId", "activityId", "venueId", "date", "dayOfWeek",
            "startTime", "endTime", "startSec", "endSec", "isExpired",
            "dateType", "occurrenceNote",
        ],
        occurrences,
    )
    write_csv(
        OUT_PUBLIC / "oldham-activity-discrepancies-audit.csv",
        ["discrepancyId", "topic", "sourcesCompared", "resolution"],
        discrepancies,
    )

    manifest = {
        "generatedAt": CHECKED_DATE,
        "referenceToday": REFERENCE_TODAY,
        "windowStart": WINDOW_START,
        "windowEnd": WINDOW_END,
        "summary": summary,
        "sources": [
            {"name": "Oldham Youth Services", "url": OYS_URL, "status": "fetched_live_200"},
            {"name": "Oldham Libraries, Heritage & Arts (Tribe API)", "url": "https://hla.oldham.gov.uk/whats-on/", "status": "fetched_live_200"},
            {"name": "What's On Oldham (Tribe API)", "url": "https://whatson.oldham.gov.uk/", "status": "fetched_live_200"},
            {"name": "Oldham Best Start Family Hubs", "url": "https://familyhubs.oldham.gov.uk/activities-and-events/", "status": "fetched_live_200_plus_whatson_api"},
            {"name": "Mahdlo Youth Zone", "url": MAHDLO_URL, "status": "http_403_secondary_corroborated"},
            {"name": "TOGS Mind Take 5", "url": "https://www.togsmind.org/youth-in-mind/take-5/", "status": "verified_primary"},
            {"name": "Oldham Active", "url": "https://www.oldhamactive.co.uk/venues/", "status": "opening_hours_excluded_unconfirmed_slots"},
            {"name": "Positive Steps", "url": "https://positive-steps.org.uk/services/career-guidance/", "status": "appointment_only_unconfirmed"},
        ],
        "providerBiGaps": provider_bi_gaps,
        "files": [
            "oldham-activity-venues.csv",
            "oldham-activities.csv",
            "oldham-session-occurrences.csv",
            "oldham-activity-discrepancies-audit.csv",
            "source-manifest.json",
        ],
    }
    with open(OUT_PUBLIC / "source-manifest.json", "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    # =========================================================================
    # F. GENERATE /src/data/activitiesAccessData.ts
    # =========================================================================
    ts_code = f"""// Auto-generated from verified Oldham public sources (checked {CHECKED_DATE})
// Reusable CSV/JSON exports live in /public/data/activities-access/

export const ACTIVITIES_CHECKED_DATE = {json.dumps(CHECKED_DATE)};
export const ACTIVITIES_REFERENCE_TODAY = {json.dumps(REFERENCE_TODAY)};
export const ACTIVITIES_DEFAULT_WEEK_START = {json.dumps(DEFAULT_WEEK_START)};
export const ACTIVITIES_DEFAULT_DATE = {json.dumps(DEFAULT_DATE)};

export type ActivityAudienceType =
  | 'young_people'
  | 'young_parents'
  | 'children_families'
  | 'babies_under_5'
  | 'all_ages';

export type ActivityCategory =
  | 'Youth club'
  | 'Youth voice & targeted'
  | 'Sport & active'
  | 'Arts & culture'
  | 'Gaming & digital'
  | 'Creative & community'
  | 'Wellbeing & support'
  | 'Education & careers'
  | 'Young parents & family'
  | 'Early years & babies';

export type ActivityScheduleStatus =
  | 'confirmed_dated'
  | 'confirmed_weekly'
  | 'unconfirmed_schedule'
  | 'venue_withheld';

export type ActivityAccessMode =
  | 'open_access'
  | 'booking_required'
  | 'referral_required'
  | 'membership_required'
  | 'to_confirm';

export interface ActivityVenueRecord {{
  venueId: string;
  name: string;
  address: string;
  postcode: string;
  lat: number;
  lng: number;
  coordSource: string;
  reusedExistingId: boolean;
  wardCode: string;
  wardName: string;
  district: string;
  physicalAccessibility: string;
}}

export interface ActivityRecord {{
  activityId: string;
  serviceId: string;
  existingOfferId: string;
  venueId: string;
  activityName: string;
  category: ActivityCategory;
  provider: string;
  audienceType: ActivityAudienceType;
  minAge: number | null;
  maxAge: number | null;
  maxAgeWithAdditionalNeeds: number | null;
  additionalEligibility: string;
  scheduleStatus: ActivityScheduleStatus;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  recurrence: string;
  validDates: string;
  termTimeOnly: 'yes' | 'no' | 'unknown';
  holidaysAndExceptions: string;
  isFree: 'yes' | 'no' | 'unknown';
  sessionCharge: string;
  compulsoryMembershipFee: string;
  concessions: string;
  accessMode: ActivityAccessMode;
  bookingOrReferralNotes: string;
  physicalAccessibility: string;
  sourceName: string;
  sourceUrl: string;
  dateChecked: string;
  verificationStatus: string;
  sourceDiscrepancyNote: string;
}}

export interface SessionOccurrenceRecord {{
  occurrenceId: string;
  activityId: string;
  venueId: string;
  date: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  startSec: number;
  endSec: number;
  isExpired: boolean;
  dateType: 'dated_published' | 'recurring_weekly';
  occurrenceNote: string;
}}

export interface ActivityDiscrepancyRecord {{
  discrepancyId: string;
  topic: string;
  sourcesCompared: string;
  resolution: string;
}}

export const ACTIVITY_CATEGORIES: readonly ActivityCategory[] = [
  'Youth club',
  'Youth voice & targeted',
  'Sport & active',
  'Arts & culture',
  'Gaming & digital',
  'Creative & community',
  'Wellbeing & support',
  'Education & careers',
  'Young parents & family',
  'Early years & babies',
] as const;

export const AUDIENCE_LABELS: Record<ActivityAudienceType, string> = {{
  young_people: 'Young people',
  young_parents: 'Young parents & expectant',
  children_families: 'Children & families',
  babies_under_5: 'Babies & under-5s',
  all_ages: 'All ages / community',
}};

export const ACCESS_MODE_LABELS: Record<ActivityAccessMode, string> = {{
  open_access: 'Open access / drop-in',
  booking_required: 'Booking required',
  referral_required: 'Referral / contact first',
  membership_required: 'Membership required',
  to_confirm: 'To confirm',
}};

export const ACTIVITIES_SUMMARY = {json.dumps(summary, indent=2)} as const;

export const ACTIVITIES_PROVIDER_BI_GAPS: readonly string[] = {json.dumps(provider_bi_gaps, indent=2)};

export const ACTIVITY_VENUES: readonly ActivityVenueRecord[] = {json.dumps(used_venues, indent=2, ensure_ascii=False)};

export const ACTIVITY_RECORDS: readonly ActivityRecord[] = {json.dumps(activities, indent=2, ensure_ascii=False)};

export const SESSION_OCCURRENCES: readonly SessionOccurrenceRecord[] = {json.dumps(occurrences, indent=2, ensure_ascii=False)};

export const ACTIVITY_DISCREPANCIES: readonly ActivityDiscrepancyRecord[] = {json.dumps(discrepancies, indent=2, ensure_ascii=False)};

export const ACTIVITY_VENUE_BY_ID: ReadonlyMap<string, ActivityVenueRecord> = new Map(
  ACTIVITY_VENUES.map((v) => [v.venueId, v])
);

export const ACTIVITY_BY_ID: ReadonlyMap<string, ActivityRecord> = new Map(
  ACTIVITY_RECORDS.map((a) => [a.activityId, a])
);

export function activityMatchesAge(
  act: ActivityRecord,
  age: number | null,
  includeSendAgeExtension: boolean
): boolean {{
  if (age === null) return true;
  if (act.minAge === null && act.maxAge === null && act.maxAgeWithAdditionalNeeds === null) {{
    return true;
  }}
  if (act.minAge !== null && age < act.minAge) return false;
  const upper =
    includeSendAgeExtension && act.maxAgeWithAdditionalNeeds !== null
      ? Math.max(act.maxAge ?? 0, act.maxAgeWithAdditionalNeeds)
      : act.maxAge;
  if (upper !== null && age > upper) return false;
  return true;
}}

export function formatAgeRange(act: ActivityRecord): string {{
  if (act.minAge === null && act.maxAge === null) {{
    return 'Not published / all ages';
  }}
  let base =
    act.minAge !== null && act.maxAge !== null
      ? `Ages ${{act.minAge}}–${{act.maxAge}}`
      : act.minAge !== null
      ? `Ages ${{act.minAge}}+`
      : `Up to age ${{act.maxAge}}`;
  if (act.maxAgeWithAdditionalNeeds !== null && act.maxAgeWithAdditionalNeeds > (act.maxAge ?? 0)) {{
    base += ` (up to ${{act.maxAgeWithAdditionalNeeds}} SEND)`;
  }}
  return base;
}}

export function getActivityDistricts(): string[] {{
  return Array.from(new Set(ACTIVITY_VENUES.map((v) => v.district))).sort();
}}

export function getActivityWards(): string[] {{
  return Array.from(new Set(ACTIVITY_VENUES.map((v) => v.wardName))).sort();
}}
"""

    with open(OUT_TS, "w", encoding="utf-8") as f:
        f.write(ts_code)

    print("SUCCESS! Summary:", json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
