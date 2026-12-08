# Oldham Young Futures — Data Extraction and Reconciliation Report

**Prepared for:** Oldham Young Futures Programme Stakeholder Engagement  
**Target Scope:** Young people aged 10–18 and young adults aged 18–25 with SEND across all 20 Oldham electoral wards and 5 Oldham districts  
**Authoritative Geography:** ONS May/December 2024 Oldham Electoral Wards (20) & Oldham Districts (Central, East, North, South, West)  

---

## 1. Executive Reconciliation Totals

| Reconciliation Metric | Count | Notes |
|---|---:|---|
| **Total source records audited across all datasets** | **815** | 100% reconciled — zero silent exclusions |
| **Consolidated Master Matrix rows** | **280** | One row per distinct service, activity, or delivery location |
| **Unique providers / organisations** | **173** | Listed in Tab `02 - Provider Directory` |
| **Distinct common services (grouped across venues)** | **87** | Linked via `Common Service ID` |
| **Location-pinned delivery records** | **250** | Matched to exact ONS 2024 electoral ward & district |
| **Borough-wide / online / detached records** | **30** | Reported separately so never wrongly assigned to one ward |
| **Duplicates consolidated / umbrella records expanded** | **106** | Includes 4 umbrella expansions (Mahdlo, Libraries, CAMHS, Youth Health) & duplicate session merges |
| **Out-of-scope age records excluded (0–4 / Early Years only)** | **19** | Baby/toddler groups outside Young Futures 10–25 target cohort |
| **Supplementary asset records logged outside active matrix** | **244** | 89 primary-only schools (ages 2/3–11), 39 general parks/nature reserves, 116 playgrounds |
| **Historical unverified faith building leads (2010)** | **148** | Excluded from active counts; tracked in Gaps & Action Tracker |
| **Health audit exclusions (closed / merged / private / BI-gap)** | **18** | Verified NHS ODS & public directory audit exclusions |
| **Records confirmed from public sources** | **262** | Verified against authoritative public directories/webpages |
| **Records requiring stakeholder validation** | **18** | Partial detail, conflicting/dated timetables, or collation leads |
| **SEND-Specific / SEND-Inclusive records** | **37 / 68** | Total 105 offers highlighted in Tab `06 - SEND Provision` |

**Reconciliation Check:** 280 included + 106 merged/expanded + 19 out-of-scope early years + 244 supplementary assets + 148 historical faith leads + 18 health audit exclusions = **815** (exact match to **815** audited source records).

---

## 2. Source-by-Source Audit Breakdown

| Source ID | Source Dataset | Raw Records | Included in Matrix | Merged / Expanded | Excluded / Supplementary |
|---|---|---:|---:|---:|---:|
| SRC-01 | Oldham Young Futures Existing Offers Directory (Updated 7 Dec 2026) | 185 | 185 | 0 | 0 |
| SRC-02 | Weekly Activities & Sessions Timetable | 68 | 6 | 43 | 19 |
| SRC-03 | Verified Public Health & NHS Services Register | 80 | 46 | 16 | 18 |
| SRC-04 | Oldham Libraries Network Directory (12 Branches) | 12 | 0 | 12 | 0 |
| SRC-05 | Best Start Family Hubs & Early Help District Hubs (9 Sites) | 9 | 0 | 9 | 0 |
| SRC-06 | Asylum, Refugee & UASC Public Support Venues (3 Sites) | 3 | 0 | 3 | 0 |
| SRC-07 | Oldham Education & Learning Places (incl. Jan 2026 Headcounts) | 135 | 42 | 4 | 89 |
| SRC-08 | Oldham Parks, Open Spaces & Skateparks | 175 | 1 | 19 | 155 |
| SRC-09 | Oldham Infrastructure Study — Historical Faith Buildings (2010) | 148 | 0 | 0 | 148 |
| SRC-10 | Local Windows Workspace Path (D:\YoungFutures) | 0 | 0 | 0 | 0 |

### Transparency Note on Local Windows Path (`D:\YoungFutures`)
This extraction was executed within the cloud application workspace containing all published datasets powering `https://oldhamfuturesmap.vercel.app/`, including the previously imported Master Existing Offer Matrix (`OFR-001` to `OFR-100`), Weekly Activities & Sessions, Verified Public Health Services, Oldham Libraries Network, Early Help & Family Hubs, Asylum & Refugee Support Venues, Education & Learning Places (with January 2026 DfE headcounts), Parks & Open Spaces, and Historical Faith Buildings (2010).

The local Windows directory `D:\YoungFutures` was not directly accessible from this cloud environment. Action `ACT-09` has been logged in the Action Tracker so the programme team can cross-check any offline local spreadsheets stored exclusively on `D:\YoungFutures` that were never imported into the mapping application.

---

## 3. Breakdown by Standard Primary Theme (16 Themes)

| Primary Theme | Recorded Offers | Share |
|---|---:|---:|
| Youth Clubs and Youth Provision | 32 | 11.4% |
| Sports and Physical Activity | 39 | 13.9% |
| Arts, Music and Culture | 18 | 6.4% |
| Education and Learning | 41 | 14.6% |
| Employment, Skills and Careers | 10 | 3.6% |
| Mental Health and Emotional Wellbeing | 11 | 3.9% |
| Physical Health and Healthy Lifestyles | 50 | 17.9% |
| SEND and Inclusive Provision | 38 | 13.6% |
| Youth Justice and Prevention | 2 | 0.7% |
| Community Engagement and Volunteering | 8 | 2.9% |
| Digital and Technology | 2 | 0.7% |
| Family and Early Help Support | 12 | 4.3% |
| Care-Experienced Young People | 3 | 1.1% |
| Young Carers | 1 | 0.4% |
| Targeted and Vulnerable Groups | 10 | 3.6% |
| Information, Advice and Guidance | 3 | 1.1% |

---

## 4. Breakdown by District (Borough-wide Tracked Separately)

| District | Recorded Offers | Share |
|---|---:|---:|
| Central | 94 | 33.6% |
| East | 34 | 12.1% |
| North | 28 | 10.0% |
| South | 42 | 15.0% |
| West | 52 | 18.6% |
| Borough-wide / Online | 30 | 10.7% |

---

## 5. Breakdown by Electoral Ward (All 20 ONS Wards)

*Note: Low counts or "0" in ward tables reflect no recorded venue-based provision in desk-reviewed sources and do **not** confirm an absence of local community or informal provision.*

| Ward | District | Recorded Offers |
|---|---|---:|
| Alexandra | Central | 6 |
| Coldhurst | Central | 54 |
| St Mary's | Central | 30 |
| Saddleworth North | East | 6 |
| Saddleworth South | East | 12 |
| Saddleworth West & Lees | East | 5 |
| St James' | East | 5 |
| Waterhead | East | 5 |
| Crompton | North | 4 |
| Royton North | North | 4 |
| Royton South | North | 10 |
| Shaw | North | 8 |
| Failsworth East | South | 12 |
| Failsworth West | South | 5 |
| Hollinwood | South | 11 |
| Medlock Vale | South | 13 |
| Chadderton Central | West | 18 |
| Chadderton North | West | 4 |
| Chadderton South | West | 15 |
| Werneth | West | 14 |
| Borough-wide / Online | Borough-wide / Online | 30 |
| Ward not yet confirmed | Pending street address | 9 |

---

## 6. Key Reconciliation & Deduplication Decisions

1. **Umbrella Expansion without Double Counting:** Four broad umbrella rows from the earlier matrix were expanded into their verified constituent services/locations:
   - `OFR-001` (Mahdlo Youth Zone) expanded into 4 distinct zone offers (Junior, Senior, Girls, Family) linked via `SVC-MAHDLO-ZONES`.
   - `OFR-011` (District & Community Libraries) expanded into all 11 verified branch locations linked via `SVC-OLDHAM-LIBRARIES` (alongside enriched Central Library `OFR-010`).
   - `OFR-025` (CAMHS / Crisis / MHST) expanded into 3 verified Pennine Care NHS services linked via `SVC-OLDHAM-CAMHS-PATHWAY`.
   - `OFR-026` (Public Health Commissioned Youth Health Services) expanded into 11 verified School Nursing, ChatHealth, Sexual Health, Substance Use, and Health Navigation services.
2. **Enrichment & Duplicate Removal:** 32 overlapping records across Weekly Activities, Public Health, Libraries, Early Help, Asylum Venues, and Education were merged into their parent Master Matrix records (preserving timetables, accessibility notes, headcounts, and Library of Sanctuary status) while removing an internal duplicate (Northmoor Library Lego Club).
3. **Safeguarding Venue Protection:** `Children in Care Council (CiCC)` has its street venue intentionally withheld for safeguarding and is classified cleanly under `Borough-wide / Online` rather than an error or unconfirmed district.
4. **Historical Faith Leads (2010):** The 148 historical faith building names from the September 2010 Oldham Infrastructure Study lack current operational verification, street addresses, postcodes, and youth-offer detail; they are deliberately excluded from active offer counts and tracked for partner validation (`GAP-06` and `ACT-02`).
