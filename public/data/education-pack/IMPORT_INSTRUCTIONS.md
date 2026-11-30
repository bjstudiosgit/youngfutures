# Oldham Young Futures — Public Education Data Pack

Generated: 2026-11-27T11:37:42.697Z  
Local Authority: **Oldham (E08000004 / old LA 353)**

## 1. Included Files (`/public/data/education-pack/`)

| File | Geography | Reporting Period | Rows / Features |
| --- | --- | --- | ---: |
| `oldham-ward-neet-16-17.csv` | Ward (20 wards × 2 periods) | June 2026 & June 2024 | 40 |
| `oldham-ward-neet-16-17.geojson` | Ward polygons (ONS Dec 2024) | June 2026 & June 2024 | 20 |
| `oldham-absence-schools-2025-26.csv` | School (URN) | 2025/26 Autumn and spring term | 106 |
| `oldham-absence-borough-characteristics-2025-26.csv` | Local authority (E08000004) | 2025/26 Autumn and spring term | 265 |
| `oldham-exclusions-schools-2024-25.csv` | School (URN) | 2024/25 Full academic year | 106 |
| `oldham-alternative-provision-2025-26.csv` | Local authority (E08000004) | 2025/26 Academic year | 279 |
| `oldham-sen-schools-2025-26.csv` | School (URN) | 2025/26 (January 2026 census) | 124 |
| `oldham-ehc-plans-borough-2025-26.csv` | Local authority (E08000004) | January 2026 (2025/26) | 1050 |
| `source-manifest.json` | Metadata | All | — |

## 2. Verification Summary

- **Ward NEET (16–17) June 2024 baseline**: **20 / 20 distinct wards** verified (Oldham Borough: **4.7%**, Council 10 July 2024 Q8 pp. 9–10).
- **Ward NEET (16–17) June 2026**: **20 / 20 distinct wards** verified (Oldham Borough: **3.7%**, JSNA Ward Profiles Aug 2026, Economy p. 7 & Sources p. 12, Positive Steps).
  - **Saddleworth South resolution**: JSNA people-places webpage link for Saddleworth South currently points to Saddleworth West & Lees (2.4%). The true Saddleworth South profile was retrieved directly at https://www.jsnaoldham.co.uk/cms-data/depot/places-depot/Saddleworth_South_Ward_Profile_2026-08.pdf and verified internally (p.1 title "Saddleworth South", p.7 headline KPI 1.4%, p.7 2026-Jun chart 1.40%, p.12 Positive Steps source note). Saddleworth West & Lees remains attached to E05014660 (2.4%).
- **Ward boundary join**: Every ward code joins 1:1 to the existing ONS December 2024 ward boundaries in `src/data/oldhamPopulation2024.ts` (**20/20 PASS**).
- **School URN joins** (against `src/data/educationPlacesData.ts`, 129 URNs across 135 sites):
  - Absence 2025/26 (Autumn & Spring): **99 / 106** matched (7 unmatched).
  - Suspensions & Exclusions 2024/25: **90 / 106** matched (16 unmatched).
  - School-level SEN Jan 2026: **116 / 124** matched (8 unmatched).

## 3. Importing into Google AI Studio

1. All pack CSVs and GeoJSON are pre-staged in `/public/data/education-pack/` (served live at `/data/education-pack/<filename>`) and compiled into `/public/data/oldham-education-pack.json`.
2. To reuse in another Google AI Studio project, upload `oldham-ward-neet-16-17.geojson` (for ward-level NEET overlays joined on `ward_code`) and the school-level CSVs (joined on exact 6-digit `urn` to `educationPlacesData.ts`).
3. Keep school-level datasets at **School (URN)** geography and borough-level tables (AP, EHC caseload by age & setting, absence by pupil characteristics) at **Local authority (E08000004)** geography — do not apportion school-location counts to resident wards.

## 4. BI Request — Remaining Data Gaps (Home Ward × Age)

1. **Ward-level 16–17 NEET counts, denominators & Not Known split**  
   - *Published geography*: Ward % rate only (June 2024 & June 2026)  
   - *Gap for Oldham BI*: Positive Steps / JSNA ward profiles publish 16–17 NEET % rates only; numerator headcounts, cohort denominators, age 16 vs 17 split, and Not Known counts by ward require an Oldham BI / Positive Steps extract.
2. **Persistent & severe absence by pupil home ward and age band**  
   - *Published geography*: School URN (location of school) & Local Authority by characteristics  
   - *Gap for Oldham BI*: DfE publishes school-level absence at school location and borough-level pupil characteristics, not by pupils’ home ward × age band (10–15 / 16–17). Home-ward residence mapping requires Oldham BI.
3. **Suspensions & permanent exclusions by pupil home ward and age band**  
   - *Published geography*: School URN (2024/25 academic year)  
   - *Gap for Oldham BI*: DfE publishes school-level suspensions and exclusions at school location only. Pupil home-ward and age-band disaggregation requires Oldham BI.
4. **Alternative provision (school-arranged & LA-funded) by home ward, age & setting URN**  
   - *Published geography*: Local Authority (Oldham E08000004) only in DfE 2025/26 SPC  
   - *Gap for Oldham BI*: DfE publishes school-arranged AP and LA-funded AP at Local Authority level only (not by individual school URN or pupil home ward). Home-ward × age mapping requires Oldham BI.
5. **Active EHC plans (ages 8–25 / 16–25) by resident home ward**  
   - *Published geography*: School URN (school-level SEN) & Local Authority (EHC plans by age & setting)  
   - *Gap for Oldham BI*: DfE publishes school-level SEN at school location and borough-level EHC caseload by single year of age (including ages 16–25, post-16 FE & NEET), but not by resident home ward. Resident ward-by-age EHC counts (especially 18–25 Young Futures SEND eligibility) require Oldham BI.
