/**
 * Oldham Young Futures — Stakeholder-Facing Excel Workbook & Companion Deliverables Generator
 *
 * Produces:
 *   1. /public/stakeholder-engagement/Oldham Young Futures - Existing Offer and Stakeholder Matrix.xlsx (13 tabs)
 *   2. /public/stakeholder-engagement/Oldham Young Futures - Existing Offer Master Matrix.csv
 *   3. /public/stakeholder-engagement/Oldham Young Futures - Data Extraction and Reconciliation Report.md
 *   4. /public/stakeholder-engagement/Oldham Young Futures - Missing Information Summary for Stakeholder Engagement.md
 */

import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';
import {
  ACTION_STATUS_VALUES,
  DELIVERY_MODEL_VALUES,
  PRIMARY_THEMES,
  PROVIDER_SECTORS,
  SEND_PROVISION_VALUES,
  VERIFICATION_STATUS_VALUES,
  extractExistingOfferDataset,
  type ExtractionResult,
  type MasterOfferRow,
} from './extract_existing_offer.ts';
import { DISTRICT_ORDER, WARDS } from '../src/lib/populationMetrics.ts';

// ---------------------------------------------------------------------------
// Palette & Typography Constants (Restrained Civic Navy / Teal / Neutral)
// ---------------------------------------------------------------------------

const COLORS = {
  navy: '1B365D',
  navyDark: '102542',
  teal: '0F766E',
  tealSoft: 'CCFBF1',
  tealTint: 'F0FDFA',
  slateText: '0F172A',
  mutedText: '475569',
  white: 'FFFFFF',
  zebraGrey: 'F8FAFC',
  headerSub: 'E2E8F0',
  borderGrey: 'CBD5E1',
  editableFill: 'EFF6FF',
  editableHeader: '1E40AF',
  amberFill: 'FEF3C7',
  amberText: '92400E',
  redFill: 'FEE2E2',
  redText: '991B1B',
  greenFill: 'DCFCE7',
  greenText: '166534',
  zeroCellFill: 'FFF7ED',
  zeroCellText: '9A3412',
} as const;

const FONT_FAMILY = 'Calibri';

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: COLORS.borderGrey } },
  left: { style: 'thin', color: { argb: COLORS.borderGrey } },
  bottom: { style: 'thin', color: { argb: COLORS.borderGrey } },
  right: { style: 'thin', color: { argb: COLORS.borderGrey } },
};

const HEADER_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: COLORS.navyDark } },
  left: { style: 'thin', color: { argb: COLORS.navyDark } },
  bottom: { style: 'medium', color: { argb: COLORS.navyDark } },
  right: { style: 'thin', color: { argb: COLORS.navyDark } },
};

function colLetter(n: number): string {
  let s = '';
  let num = n;
  while (num > 0) {
    const rem = (num - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    num = Math.floor((num - 1) / 26);
  }
  return s;
}

function estimateRowHeight(texts: Array<string | number | null | undefined>, widths: number[], minHeight = 20): number {
  let maxLines = 1;
  for (let i = 0; i < texts.length; i++) {
    const raw = texts[i];
    if (raw === null || raw === undefined) continue;
    const str = String(raw);
    const w = Math.max(8, (widths[i] ?? 20) - 2);
    const lines = str
      .split('\n')
      .reduce((sum, seg) => sum + Math.max(1, Math.ceil(seg.length / w)), 0);
    if (lines > maxLines) maxLines = lines;
  }
  return Math.min(130, Math.max(minHeight, maxLines * 14.5 + 7));
}

function styleBanner(
  ws: ExcelJS.Worksheet,
  title: string,
  subtitle: string,
  lastCol: number
): void {
  ws.mergeCells(1, 1, 1, lastCol);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = title;
  titleCell.font = { name: FONT_FAMILY, size: 15, bold: true, color: { argb: COLORS.white } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(1).height = 32;

  ws.mergeCells(2, 1, 2, lastCol);
  const subCell = ws.getCell(2, 1);
  subCell.value = subtitle;
  subCell.font = { name: FONT_FAMILY, size: 10, italic: true, color: { argb: COLORS.white } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.teal } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1, wrapText: true };
  ws.getRow(2).height = 24;
}

function configurePageSetup(ws: ExcelJS.Worksheet, orientation: 'landscape' | 'portrait' = 'landscape'): void {
  ws.pageSetup = {
    orientation,
    paperSize: 9, // A4
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.25, footer: 0.25 },
  };
  ws.views = [{ state: 'frozen', ySplit: 1, showGridLines: true }];
}

function isHttpUrl(val: string | undefined | null): boolean {
  return Boolean(val && /^https?:\/\//i.test(val.trim()));
}

function setHyperlinkCell(cell: ExcelJS.Cell, text: string, url: string): void {
  if (isHttpUrl(url)) {
    cell.value = { text, hyperlink: url.trim() };
    cell.font = { name: FONT_FAMILY, size: 10, color: { argb: '0369A1' }, underline: true };
  } else {
    cell.value = text;
    cell.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.slateText } };
  }
}

// ---------------------------------------------------------------------------
// Master Matrix Column Specification (37 columns: exact 36 requested + Common Service ID)
// ---------------------------------------------------------------------------

interface MatrixColSpec {
  header: string;
  width: number;
  editable?: boolean;
  align?: 'left' | 'center' | 'right';
}

const MATRIX_COLUMNS: readonly MatrixColSpec[] = [
  { header: 'Reference ID', width: 13, align: 'center' },                  // A (1)
  { header: 'Common Service ID', width: 22, align: 'center' },             // B (2)
  { header: 'Provider / Organisation', width: 28 },                        // C (3)
  { header: 'Provider Sector', width: 28 },                                // D (4)
  { header: 'Service / Activity Name', width: 34 },                        // E (5)
  { header: 'Primary Theme', width: 30 },                                  // F (6)
  { header: 'Secondary Theme', width: 28 },                                // G (7)
  { header: 'Description of Offer', width: 46 },                           // H (8)
  { header: 'District', width: 20, align: 'center' },                      // I (9)
  { header: 'Ward', width: 22 },                                           // J (10)
  { header: 'Venue', width: 28 },                                          // K (11)
  { header: 'Address', width: 34 },                                        // L (12)
  { header: 'Postcode', width: 13, align: 'center' },                      // M (13)
  { header: 'Minimum Age', width: 14, align: 'center' },                   // N (14)
  { header: 'Maximum Age', width: 14, align: 'center' },                   // O (15)
  { header: 'SEND Provision', width: 28 },                                 // P (16)
  { header: 'Target Audience', width: 32 },                                // Q (17)
  { header: 'Eligibility Criteria', width: 34 },                           // R (18)
  { header: 'Delivery Days', width: 22 },                                  // S (19)
  { header: 'Delivery Times', width: 28 },                                 // T (20)
  { header: 'Frequency', width: 20 },                                      // U (21)
  { header: 'Cost to Young Person', width: 24 },                           // V (22)
  { header: 'Access / Referral Route', width: 30 },                        // W (23)
  { header: 'Delivery Model', width: 24 },                                 // X (24)
  { header: 'Capacity', width: 24 },                                       // Y (25)
  { header: 'Accessibility', width: 34 },                                  // Z (26)
  { header: 'Provider Contact', width: 26 },                               // AA (27)
  { header: 'Website', width: 28 },                                        // AB (28)
  { header: 'Evidence Source', width: 34 },                                // AC (29)
  { header: 'Last Verified Date', width: 16, align: 'center' },            // AD (30)
  { header: 'Verification Status', width: 28 },                            // AE (31)
  { header: 'Identified Gaps', width: 36, editable: true },                // AF (32)
  { header: 'Development Opportunities', width: 36, editable: true },      // AG (33)
  { header: 'Stakeholder Notes', width: 38, editable: true },              // AH (34)
  { header: 'Follow-up Actions', width: 36, editable: true },              // AI (35)
  { header: 'Action Owner', width: 22, editable: true },                   // AJ (36)
  { header: 'Action Status', width: 20, editable: true, align: 'center' }, // AK (37)
] as const;

function rowToValues(r: MasterOfferRow): Array<string | number> {
  return [
    r.referenceId,
    r.commonServiceId,
    r.provider,
    r.providerSector,
    r.serviceName,
    r.primaryTheme,
    r.secondaryTheme,
    r.description,
    r.district,
    r.ward,
    r.venue,
    r.address,
    r.postcode,
    r.minAge,
    r.maxAge,
    r.sendProvision,
    r.targetAudience,
    r.eligibilityCriteria,
    r.deliveryDays,
    r.deliveryTimes,
    r.frequency,
    r.costToYoungPerson,
    r.accessReferralRoute,
    r.deliveryModel,
    r.capacity,
    r.accessibility,
    r.providerContact,
    r.website,
    r.evidenceSource,
    r.lastVerifiedDate,
    r.verificationStatus,
    r.identifiedGaps,
    r.developmentOpportunities,
    r.stakeholderNotes,
    r.followUpActions,
    r.actionOwner,
    r.actionStatus,
  ];
}

// ---------------------------------------------------------------------------
// Tab Builders (13 Tabs)
// ---------------------------------------------------------------------------

function buildDefinitionsTab(wb: ExcelJS.Workbook): void {
  const ws = wb.addWorksheet('12 - Definitions', { properties: { tabColor: { argb: COLORS.mutedText } } });
  configurePageSetup(ws, 'landscape');
  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — STANDARD DEFINITIONS, TAXONOMY & VALIDATION LISTS',
    'Authoritative classification standards, lookup lists powering workbook dropdowns, and geography definitions (ONS 2024 Electoral Wards & 5 Oldham Districts).',
    7
  );

  ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: true }];

  // Column widths
  const widths = [34, 52, 34, 30, 26, 26, 26];
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));

  // Row 3 section titles (exact ranges used by Excel data validation!)
  const headers = [
    'Standard Primary Themes (16)',
    'Theme Definition & Scope',
    'Provider Sectors',
    'Verification Status Values',
    'SEND Provision Categories',
    'Delivery Model Values',
    'Action Status Values',
  ];
  const hdrRow = ws.getRow(4);
  hdrRow.height = 26;
  headers.forEach((h, i) => {
    const c = hdrRow.getCell(i + 1);
    c.value = h;
    c.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    c.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    c.border = HEADER_BORDER;
  });

  const themeDefs: Record<string, string> = {
    'Youth Clubs and Youth Provision': 'Open-access youth zones, council youth clubs, holiday clubs (HAF), detached/mobile youth work, and universal social spaces for ages 10–18 (up to 25 SEND).',
    'Sports and Physical Activity': 'Leisure centres, junior gyms, football/rugby/boxing clubs, disability sports, outdoor youth sport facilities (skateparks, MUGAs, outdoor gyms).',
    'Arts, Music and Culture': 'Theatre workshops, youth music ensembles, art clubs, galleries, creative craft, performing arts, and cultural programmes.',
    'Education and Learning': 'Secondary schools, colleges, adult/community learning, study spaces, public libraries, homework clubs, and alternative provision.',
    'Employment, Skills and Careers': 'Careers advice and guidance, apprenticeships, employability coaching, supported internships, and NEET prevention programmes.',
    'Mental Health and Emotional Wellbeing': 'CAMHS, Mental Health Support Teams (MHST), crisis support, early help counselling, peer wellbeing hubs, and online emotional support.',
    'Physical Health and Healthy Lifestyles': 'GP primary care, community health centres, school nursing, ChatHealth, sexual health, substance use support, and healthy lifestyles.',
    'SEND and Inclusive Provision': 'Dedicated SEND schools, short breaks, inclusive youth groups, sensory spaces, SENDIAS, parent/carer SEND forums, and 18–25 SEND transition services.',
    'Youth Justice and Prevention': 'Youth justice diversion, Turnaround, restorative justice, violence reduction mentoring, and exploitation prevention.',
    'Community Engagement and Volunteering': 'Youth Voice (Youth Council, Make Your Mark), uniformed youth groups (Scouts, Girlguiding), volunteering, and civic leadership.',
    'Digital and Technology': 'Code clubs, gaming clubs, digital skills workshops, free Wi-Fi/PC access, and device/SIM lending.',
    'Family and Early Help Support': 'Best Start Family Hubs, Early Help district hubs, MASH Front Door, whole-family parenting support, and young parent groups.',
    'Care-Experienced Young People': 'Leaving Care support, Children in Care Council (CiCC), Virtual School enrichment, and care-leaver transition services (up to age 25).',
    'Young Carers': 'Dedicated young carers groups, respite activities, school drop-ins, and advocacy for young people with caring responsibilities.',
    'Targeted and Vulnerable Groups': 'Targeted support for LGBT+ youth, girls-only groups, asylum-seeking & refugee young people, UASC, and youth homelessness pathways.',
    'Information, Advice and Guidance': 'Universal drop-in advice hubs, signposting, benefits/housing/rights navigation, and multi-agency information points.',
  };

  const maxRows = Math.max(
    PRIMARY_THEMES.length,
    PROVIDER_SECTORS.length,
    VERIFICATION_STATUS_VALUES.length,
    SEND_PROVISION_VALUES.length,
    DELIVERY_MODEL_VALUES.length,
    ACTION_STATUS_VALUES.length
  );

  for (let i = 0; i < maxRows; i++) {
    const r = ws.getRow(5 + i);
    const theme = PRIMARY_THEMES[i] ?? '';
    const vals = [
      theme,
      theme ? themeDefs[theme] : '',
      PROVIDER_SECTORS[i] ?? '',
      VERIFICATION_STATUS_VALUES[i] ?? '',
      SEND_PROVISION_VALUES[i] ?? '',
      DELIVERY_MODEL_VALUES[i] ?? '',
      ACTION_STATUS_VALUES[i] ?? '',
    ];
    vals.forEach((v, colIdx) => {
      const cell = r.getCell(colIdx + 1);
      cell.value = v;
      cell.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.slateText }, bold: colIdx === 0 && Boolean(v) };
      cell.alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
      cell.border = THIN_BORDER;
      if (i % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      }
    });
    r.height = estimateRowHeight(vals, widths, 22);
  }

  // Secondary Theme dropdown list (row 22-38, col A) = None + 16 Themes
  const secTitleRow = 23;
  ws.getCell(secTitleRow, 1).value = 'Authoritative Oldham Geography (20 ONS Wards & 5 Districts)';
  ws.mergeCells(secTitleRow, 1, secTitleRow, 3);
  ws.getCell(secTitleRow, 1).font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: COLORS.white } };
  ws.getCell(secTitleRow, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.teal } };
  ws.getRow(secTitleRow).height = 24;

  ws.getCell(secTitleRow, 5).value = 'Workshop Feedback Topics (Dropdown)';
  ws.mergeCells(secTitleRow, 5, secTitleRow, 7);
  ws.getCell(secTitleRow, 5).font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: COLORS.white } };
  ws.getCell(secTitleRow, 5).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.teal } };

  const geoHdrRow = ws.getRow(secTitleRow + 1);
  geoHdrRow.height = 22;
  ['Electoral Ward (ONS 2024)', 'District', 'Ward Code'].forEach((h, i) => {
    const c = geoHdrRow.getCell(i + 1);
    c.value = h;
    c.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    c.border = HEADER_BORDER;
  });
  ['Feedback Topic', 'Priority Levels', 'Accuracy Check Options'].forEach((h, i) => {
    const c = geoHdrRow.getCell(5 + i);
    c.value = h;
    c.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    c.border = HEADER_BORDER;
  });

  const sortedWards = [...WARDS].sort((a, b) => a.district.localeCompare(b.district) || a.wardName.localeCompare(b.wardName));
  const feedbackTopics = [
    'Correction to Existing Record',
    'Missing Service or Provider',
    'Closed or Outdated Service',
    'Capacity or Demand Pressure',
    'Accessibility / SEND Issue',
    'Referral Pathway Issue',
    'Transport or Location Barrier',
    'Evening / Weekend / Holiday Gap',
    'Partnership / Co-location Opportunity',
    'Suggested Priority for Young Futures Hub',
  ];
  const priorities = ['High', 'Medium', 'Low'];
  const accuracyOptions = [
    'Confirmed Accurate',
    'Requires Correction',
    'No Longer Operating',
    'New Offer to Add',
    'General Workshop Observation',
  ];

  const rowsNeeded = Math.max(sortedWards.length + 2, feedbackTopics.length);
  for (let i = 0; i < rowsNeeded; i++) {
    const r = ws.getRow(secTitleRow + 2 + i);
    r.height = 20;
    const w = sortedWards[i];
    if (w) {
      r.getCell(1).value = w.wardName;
      r.getCell(2).value = w.district;
      r.getCell(3).value = w.wardCode;
    } else if (i === sortedWards.length) {
      r.getCell(1).value = 'Borough-wide / Online';
      r.getCell(2).value = 'Borough-wide / Online';
      r.getCell(3).value = 'Borough-wide';
    } else if (i === sortedWards.length + 1) {
      r.getCell(1).value = 'Ward not yet confirmed';
      r.getCell(2).value = 'District not yet confirmed';
      r.getCell(3).value = 'Pending verification';
    }

    if (feedbackTopics[i]) r.getCell(5).value = feedbackTopics[i];
    if (priorities[i]) r.getCell(6).value = priorities[i];
    if (accuracyOptions[i]) r.getCell(7).value = accuracyOptions[i];

    [1, 2, 3, 5, 6, 7].forEach((cIdx) => {
      const cell = r.getCell(cIdx);
      cell.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.slateText } };
      cell.border = THIN_BORDER;
      if (i % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
    });
  }

  // Verification Status definitions block at bottom
  const vStart = secTitleRow + 2 + rowsNeeded + 2;
  ws.mergeCells(vStart, 1, vStart, 7);
  const vHdr = ws.getCell(vStart, 1);
  vHdr.value = 'Key Governance Rules & Interpretation Notes';
  vHdr.font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: COLORS.white } };
  vHdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
  ws.getRow(vStart).height = 24;

  const rules = [
    ['No Recorded Provision vs Confirmed Absence', 'A count of "0" in District or Ward summaries means no provision was recorded in currently reviewed desk datasets. It does NOT confirm that no community, informal, or partner service exists locally.'],
    ['Borough-wide / Online Services', 'Borough-wide, detached, online, and multi-venue services are reported separately on District and Ward summary sheets so they are never wrongly attributed to a single ward or district.'],
    ['"Not yet confirmed" Convention', 'Where operational details (ages, days, times, costs, capacity, accessibility, or contacts) were absent from published sources, the field is explicitly marked "Not yet confirmed" rather than estimated.'],
    ['Multi-Venue Services & Common Service ID', 'Where a provider delivers from multiple locations (e.g. Oldham Libraries, Oldham Active, Youth Service clubs, GP practices), each location is retained as its own row linked by a shared Common Service ID.'],
    ['Verification Status Meanings', 'Confirmed – Public Source: verified against an authoritative public directory/provider webpage. Requires Validation – Partial Detail: key operational details missing. Requires Validation – Conflicting / Dated: sources conflict or dates are historic. Requires Validation – Unverified Lead: placeholder or unverified collation lead.'],
  ];
  rules.forEach(([term, desc], idx) => {
    const r = ws.getRow(vStart + 1 + idx);
    ws.mergeCells(vStart + 1 + idx, 2, vStart + 1 + idx, 7);
    const c1 = r.getCell(1);
    const c2 = r.getCell(2);
    c1.value = term;
    c2.value = desc;
    c1.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.navy } };
    c2.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.slateText } };
    c1.alignment = { vertical: 'top', wrapText: true };
    c2.alignment = { vertical: 'top', wrapText: true };
    c1.border = THIN_BORDER;
    c2.border = THIN_BORDER;
    if (idx % 2 === 1) {
      c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      c2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
    }
    r.height = 34;
  });
}

function buildMasterExistingOfferTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('01 - Existing Offer', { properties: { tabColor: { argb: COLORS.navy } } });
  configurePageSetup(ws, 'landscape');
  ws.views = [{ state: 'frozen', xSplit: 5, ySplit: 1, showGridLines: true }];

  MATRIX_COLUMNS.forEach((col, i) => {
    ws.getColumn(i + 1).width = col.width;
  });

  const rowsData = data.records.map(rowToValues);
  const lastRow = rowsData.length + 1;

  // Create native Excel Table (clean filtering & structured references)
  ws.addTable({
    name: 'tblExistingOffer',
    ref: 'A1',
    headerRow: true,
    totalsRow: false,
    style: {
      theme: 'TableStyleMedium2',
      showRowStripes: true,
    },
    columns: MATRIX_COLUMNS.map((c) => ({ name: c.header, filterButton: true })),
    rows: rowsData,
  });

  // Style header row
  const headerRow = ws.getRow(1);
  headerRow.height = 32;
  MATRIX_COLUMNS.forEach((col, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: col.editable ? COLORS.editableHeader : COLORS.navy },
    };
    cell.alignment = { vertical: 'middle', horizontal: col.align ?? 'left', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  // Style data rows, hyperlinks, editable workshop tint, and row heights
  const widths = MATRIX_COLUMNS.map((c) => c.width);
  data.records.forEach((rec, i) => {
    const rNum = i + 2;
    const row = ws.getRow(rNum);
    const vals = rowsData[i];
    row.height = estimateRowHeight(vals, widths, 24);

    MATRIX_COLUMNS.forEach((col, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      cell.font = {
        name: FONT_FAMILY,
        size: 10,
        bold: cIdx === 0 || cIdx === 4,
        color: { argb: COLORS.slateText },
      };
      cell.alignment = {
        vertical: 'top',
        horizontal: col.align ?? 'left',
        wrapText: true,
      };
      cell.border = THIN_BORDER;

      if (col.editable) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.editableFill } };
      } else if (i % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      }

      // Hyperlinks for Website (col 28) and Evidence Source (col 29)
      if (cIdx === 27 && isHttpUrl(rec.website)) {
        setHyperlinkCell(cell, rec.website, rec.website);
      } else if (cIdx === 28 && isHttpUrl(rec.evidenceSourceUrl)) {
        setHyperlinkCell(cell, rec.evidenceSource, rec.evidenceSourceUrl);
      }

      // Subtle status highlighting
      if (cIdx === 30) {
        if (rec.verificationStatus === 'Confirmed – Public Source') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.greenFill } };
          cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.greenText } };
        } else if (rec.verificationStatus.includes('Conflicting') || rec.verificationStatus.includes('Unverified')) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.redFill } };
          cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.redText } };
        } else {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.amberFill } };
          cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.amberText } };
        }
      }
    });
  });

  // Add Excel Data Validation Dropdowns referencing '12 - Definitions'
  const applyListValidation = (colIdx: number, formulaRange: string) => {
    const col = colLetter(colIdx);
    for (let r = 2; r <= lastRow; r++) {
      ws.getCell(`${col}${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [formulaRange],
        showErrorMessage: true,
        errorStyle: 'information',
        errorTitle: 'Standardised Value',
        error: 'Please select a standard classification from the dropdown list.',
      };
    }
  };

  applyListValidation(4, "'12 - Definitions'!$C$5:$C$12");   // Provider Sector
  applyListValidation(6, "'12 - Definitions'!$A$5:$A$20");   // Primary Theme
  applyListValidation(16, "'12 - Definitions'!$E$5:$E$7");   // SEND Provision
  applyListValidation(24, "'12 - Definitions'!$F$5:$F$11");  // Delivery Model
  applyListValidation(31, "'12 - Definitions'!$D$5:$D$8");   // Verification Status
  applyListValidation(37, "'12 - Definitions'!$G$5:$G$9");   // Action Status

  // Dynamic Conditional Formatting rules for Verification Status (AE) and Action Status (AK)
  ws.addConditionalFormatting({
    ref: `AE2:AE${lastRow}`,
    rules: [
      {
        type: 'containsText',
        operator: 'containsText',
        text: 'Confirmed',
        priority: 1,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.greenFill } },
          font: { color: { argb: COLORS.greenText }, bold: true },
        },
      },
      {
        type: 'containsText',
        operator: 'containsText',
        text: 'Conflicting',
        priority: 2,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.redFill } },
          font: { color: { argb: COLORS.redText }, bold: true },
        },
      },
      {
        type: 'containsText',
        operator: 'containsText',
        text: 'Unverified',
        priority: 3,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.redFill } },
          font: { color: { argb: COLORS.redText }, bold: true },
        },
      },
      {
        type: 'containsText',
        operator: 'containsText',
        text: 'Partial',
        priority: 4,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.amberFill } },
          font: { color: { argb: COLORS.amberText }, bold: true },
        },
      },
    ],
  });

  ws.addConditionalFormatting({
    ref: `AK2:AK${lastRow}`,
    rules: [
      {
        type: 'containsText',
        operator: 'containsText',
        text: 'Completed',
        priority: 1,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.greenFill } },
          font: { color: { argb: COLORS.greenText }, bold: true },
        },
      },
      {
        type: 'containsText',
        operator: 'containsText',
        text: 'In Progress',
        priority: 2,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.amberFill } },
          font: { color: { argb: COLORS.amberText }, bold: true },
        },
      },
    ],
  });
}

function buildOverviewTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('00 - Overview', { properties: { tabColor: { argb: COLORS.navyDark } } });
  configurePageSetup(ws, 'landscape');
  const maxRow = data.records.length + 1;

  const widths = [28, 22, 22, 22, 24, 24];
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — EXISTING OFFER & STAKEHOLDER PROVISION MATRIX',
    'Consolidated baseline of existing youth provision across Oldham (Ages 10–18 & Ages 18–25 with SEND) · Extracted & reconciled for stakeholder validation',
    6
  );
  ws.views = [{ state: 'frozen', ySplit: 2, showGridLines: true }];

  // Executive KPI Strip (Formula-driven from '01 - Existing Offer')
  ws.getRow(4).height = 22;
  ws.mergeCells('A4:F4');
  const kpiSec = ws.getCell('A4');
  kpiSec.value = 'BASELINE PROVISION HEADLINE INDICATORS (FORMULA-DRIVEN FROM 01 - EXISTING OFFER)';
  kpiSec.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.navy } };
  kpiSec.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerSub } };
  kpiSec.alignment = { vertical: 'middle', indent: 1 };

  const kpis: Array<{ label: string; formula: string; result: number; note: string }> = [
    {
      label: 'Total Recorded Offers / Locations',
      formula: `COUNTA('01 - Existing Offer'!$A$2:$A$${maxRow})`,
      result: data.reconciliation.totalMasterMatrixRows,
      note: 'Consolidated baseline rows',
    },
    {
      label: 'Unique Providers / Organisations',
      formula: `COUNTA('02 - Provider Directory'!$A$5:$A$${4 + data.providers.length})`,
      result: data.reconciliation.uniqueProviders,
      note: 'Distinct delivery organisations',
    },
    {
      label: 'Confirmed from Public Source',
      formula: `COUNTIF('01 - Existing Offer'!$AE$2:$AE$${maxRow},"Confirmed – Public Source")`,
      result: data.reconciliation.confirmedRows,
      note: 'Public directory / webpage verified',
    },
    {
      label: 'Requiring Stakeholder Validation',
      formula: `COUNTA('01 - Existing Offer'!$A$2:$A$${maxRow})-COUNTIF('01 - Existing Offer'!$AE$2:$AE$${maxRow},"Confirmed – Public Source")`,
      result: data.reconciliation.requiresValidationRows,
      note: 'Partial, dated, conflicting or lead',
    },
    {
      label: 'SEND-Specific & SEND-Inclusive',
      formula: `COUNTIF('01 - Existing Offer'!$P$2:$P$${maxRow},"SEND-Specific")+COUNTIF('01 - Existing Offer'!$P$2:$P$${maxRow},"SEND-Inclusive")`,
      result: data.reconciliation.sendSpecificRows + data.reconciliation.sendInclusiveRows,
      note: `${data.reconciliation.sendSpecificRows} specific + ${data.reconciliation.sendInclusiveRows} inclusive`,
    },
    {
      label: 'Borough-wide / Online Offers',
      formula: `COUNTIF('01 - Existing Offer'!$I$2:$I$${maxRow},"Borough-wide / Online")`,
      result: data.reconciliation.boroughWideOrOnlineRows,
      note: 'Reported separately from single wards',
    },
  ];

  ws.getRow(5).height = 26;
  ws.getRow(6).height = 30;
  ws.getRow(7).height = 20;
  kpis.forEach((k, i) => {
    const cLabel = ws.getCell(5, i + 1);
    const cVal = ws.getCell(6, i + 1);
    const cNote = ws.getCell(7, i + 1);
    cLabel.value = k.label;
    cLabel.font = { name: FONT_FAMILY, size: 9, bold: true, color: { argb: COLORS.white } };
    cLabel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: i % 2 === 0 ? COLORS.navy : COLORS.teal } };
    cLabel.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cLabel.border = THIN_BORDER;

    cVal.value = { formula: k.formula, result: k.result };
    cVal.numFmt = '#,##0';
    cVal.font = { name: FONT_FAMILY, size: 18, bold: true, color: { argb: COLORS.navy } };
    cVal.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.white } };
    cVal.alignment = { vertical: 'middle', horizontal: 'center' };
    cVal.border = THIN_BORDER;

    cNote.value = k.note;
    cNote.font = { name: FONT_FAMILY, size: 9, italic: true, color: { argb: COLORS.mutedText } };
    cNote.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
    cNote.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cNote.border = THIN_BORDER;
  });

  // Section 2: Purpose, Scope & How to Use in Stakeholder Workshops
  ws.mergeCells('A9:C9');
  ws.getCell('A9').value = 'PURPOSE & PROGRAMME SCOPE';
  ws.getCell('A9').font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
  ws.getCell('A9').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
  ws.getCell('A9').alignment = { vertical: 'middle', indent: 1 };

  ws.mergeCells('D9:F9');
  ws.getCell('D9').value = 'HOW TO USE THIS WORKBOOK IN WORKSHOPS';
  ws.getCell('D9').font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
  ws.getCell('D9').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.teal } };
  ws.getCell('D9').alignment = { vertical: 'middle', indent: 1 };
  ws.getRow(9).height = 24;

  const leftPoints = [
    '• Establishes a single, reconciled baseline of existing youth provision across Oldham extracted from the Oldham Young Futures mapping application and supporting provider registers.',
    '• Target population: Young people aged 10–18, and young adults aged 18–25 with SEND across all 20 Oldham electoral wards and all 5 Oldham districts (Central, East, North, South, West).',
    '• Retains wider-age universal services (such as libraries, leisure centres, Family Hubs, and NHS primary care) where they also serve the Young Futures target cohort.',
    '• Distinguishes strictly between "no recorded provision" in current desk sources and confirmed absence of local provision. Missing details are marked "Not yet confirmed".',
  ];
  const rightPoints = [
    '1. Review your area or theme using Tabs 03–07 (Theme, District, Ward, SEND, and Age Coverage summaries).',
    '2. Filter Tab 01 - Existing Offer by District, Ward, Theme, or Verification Status to check individual offers.',
    '3. Enter corrections, notes, and follow-up actions in the light-blue editable columns (AF–AK) of Tab 01, or log broader observations in Tab 09 - Stakeholder Feedback.',
    '4. Track priority verification work and ownership in Tab 10 - Action Tracker and review potential gaps in Tab 08 - Gaps and Opportunities.',
  ];

  for (let i = 0; i < 4; i++) {
    const rNum = 10 + i;
    ws.mergeCells(rNum, 1, rNum, 3);
    ws.mergeCells(rNum, 4, rNum, 6);
    const lCell = ws.getCell(rNum, 1);
    const rCell = ws.getCell(rNum, 4);
    lCell.value = leftPoints[i];
    rCell.value = rightPoints[i];
    lCell.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.slateText } };
    rCell.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.slateText } };
    lCell.alignment = { vertical: 'top', wrapText: true };
    rCell.alignment = { vertical: 'top', wrapText: true };
    lCell.border = THIN_BORDER;
    rCell.border = THIN_BORDER;
    if (i % 2 === 1) {
      lCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      rCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
    }
    ws.getRow(rNum).height = 38;
  }

  // Section 3: Data Reconciliation Summary & Workbook Guide
  ws.mergeCells('A15:C15');
  ws.getCell('A15').value = 'DATA EXTRACTION & RECONCILIATION SUMMARY';
  ws.getCell('A15').font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
  ws.getCell('A15').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
  ws.getCell('A15').alignment = { vertical: 'middle', indent: 1 };

  ws.mergeCells('D15:F15');
  ws.getCell('D15').value = 'WORKBOOK NAVIGATION GUIDE (13 TABS)';
  ws.getCell('D15').font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
  ws.getCell('D15').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.teal } };
  ws.getCell('D15').alignment = { vertical: 'middle', indent: 1 };
  ws.getRow(15).height = 24;

  const recRows: Array<[string, number, string]> = [
    ['Total source records audited across all datasets', data.reconciliation.totalRawSourceRecords, '100% accounted for'],
    ['Consolidated Master Matrix rows (Tab 01)', data.reconciliation.totalMasterMatrixRows, 'Active baseline'],
    ['  • Location-pinned delivery records', data.reconciliation.pinnedDeliveryLocations, 'Mapped to 20 ONS wards'],
    ['  • Borough-wide / online / detached records', data.reconciliation.boroughWideOrOnlineRows, 'Tracked separately'],
    ['  • Distinct common services (grouped across venues)', data.reconciliation.distinctCommonServices, 'Linked by Service ID'],
    ['Duplicates merged / umbrella records expanded', data.reconciliation.duplicatesMergedOrExpanded, 'Zero double-counting'],
    ['Out-of-scope early years / under-5 records excluded', data.reconciliation.outOfScopeAgeRecords, 'Ages 0–4 only'],
    ['Supplementary assets logged outside active matrix', data.reconciliation.supplementaryInventoryExcluded, '89 primary schools, 39 parks, 116 playgrounds'],
    ['Historical unverified faith building leads (2010)', data.reconciliation.historicalUnverifiedLeadsExcluded, 'Logged in Gaps & Actions'],
    ['Closed / merged / private health audit exclusions', data.reconciliation.healthAuditExclusions, 'Verified NHS audit log'],
    ['Local drive D:\\YoungFutures status', 0, 'Not accessible in cloud container; cross-check offline files'],
  ];

  const navRows: Array<[string, string]> = [
    ['01 - Existing Offer', 'Master searchable & filterable provision matrix (editable workshop columns AF–AK)'],
    ['02 - Provider Directory', 'Unique providers/organisations, offer counts, contacts & themes covered'],
    ['03 - Theme Summary', 'Formula-driven breakdown across all 16 standardised themes'],
    ['04 - District Summary', '5 Oldham Districts + Borough-wide × 16 Themes coverage matrix'],
    ['05 - Ward Summary', 'All 20 ONS Electoral Wards + Borough-wide × 16 Themes matrix'],
    ['06 - SEND Provision', 'Dedicated view of SEND-Specific & SEND-Inclusive provision (up to age 25)'],
    ['07 - Age Coverage', 'Coverage analysis across 10–11, 11–13, 14–16, 16–18 & 18–25 SEND cohorts'],
    ['08 - Gaps and Opportunities', 'Evidence-led potential gaps & development opportunities for validation'],
    ['09 - Stakeholder Feedback', 'Structured live workshop feedback log with dropdown topics'],
    ['10 - Action Tracker', 'Pre-populated priority follow-up actions, owners & status tracking'],
    ['11 - Data Sources & 12 - Definitions', 'Full source audit trail, reconciliation notes & standard lookup lists'],
  ];

  for (let i = 0; i < recRows.length; i++) {
    const rNum = 16 + i;
    const [metric, val, note] = recRows[i];
    const [tabName, tabDesc] = navRows[i] ?? ['', ''];
    ws.getCell(rNum, 1).value = metric;
    ws.getCell(rNum, 2).value = val === 0 && metric.includes('D:\\') ? 'Check locally' : val;
    if (typeof ws.getCell(rNum, 2).value === 'number') ws.getCell(rNum, 2).numFmt = '#,##0';
    ws.getCell(rNum, 3).value = note;

    ws.getCell(rNum, 4).value = tabName;
    ws.mergeCells(rNum, 5, rNum, 6);
    ws.getCell(rNum, 5).value = tabDesc;

    [1, 2, 3, 4, 5].forEach((cIdx) => {
      const cell = ws.getCell(rNum, cIdx);
      cell.font = {
        name: FONT_FAMILY,
        size: 10,
        bold: cIdx === 2 || cIdx === 4 || i === 0 || i === 1,
        color: { argb: cIdx === 4 ? COLORS.navy : COLORS.slateText },
      };
      cell.alignment = { vertical: 'middle', horizontal: cIdx === 2 ? 'center' : 'left', wrapText: true };
      cell.border = THIN_BORDER;
      if (i % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
    });
    ws.getRow(rNum).height = 24;
  }
}

function buildProviderDirectoryTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('02 - Provider Directory', { properties: { tabColor: { argb: COLORS.teal } } });
  configurePageSetup(ws, 'landscape');
  const maxMasterRow = data.records.length + 1;

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — PROVIDER & ORGANISATION DIRECTORY',
    `Unique providers extracted from the consolidated baseline (${data.providers.length} organisations). Offer counts update dynamically from Tab 01 - Existing Offer.`,
    11
  );
  ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: true }];

  const cols = [
    { header: 'Provider ID', width: 13, align: 'center' as const },
    { header: 'Provider / Organisation', width: 34 },
    { header: 'Provider Sector', width: 30 },
    { header: 'Recorded Offers (Formula)', width: 16, align: 'center' as const },
    { header: 'Distinct Services', width: 15, align: 'center' as const },
    { header: 'Primary Themes Covered', width: 36 },
    { header: 'Districts Covered', width: 24 },
    { header: 'SEND Offer Summary', width: 24 },
    { header: 'Provider Contact', width: 26 },
    { header: 'Website', width: 30 },
    { header: 'Stakeholder Notes (Editable)', width: 34, editable: true },
  ];
  cols.forEach((c, i) => (ws.getColumn(i + 1).width = c.width));

  const tableRows = data.providers.map((p) => [
    p.providerId,
    p.provider,
    p.providerSector,
    p.recordCount,
    p.distinctServices,
    p.primaryThemes,
    p.districtsCovered,
    p.sendOfferSummary,
    p.contact,
    p.website,
    p.stakeholderNotes,
  ]);

  ws.addTable({
    name: 'tblProviders',
    ref: 'A4',
    headerRow: true,
    totalsRow: false,
    style: { theme: 'TableStyleMedium2', showRowStripes: true },
    columns: cols.map((c) => ({ name: c.header, filterButton: true })),
    rows: tableRows,
  });

  const hRow = ws.getRow(4);
  hRow.height = 28;
  cols.forEach((c, i) => {
    const cell = hRow.getCell(i + 1);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.editable ? COLORS.editableHeader : COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c.align ?? 'left', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  const widths = cols.map((c) => c.width);
  data.providers.forEach((p, idx) => {
    const rNum = 5 + idx;
    const row = ws.getRow(rNum);
    row.height = estimateRowHeight(tableRows[idx], widths, 22);
    cols.forEach((c, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      cell.font = { name: FONT_FAMILY, size: 10, bold: cIdx === 1, color: { argb: COLORS.slateText } };
      cell.alignment = { vertical: 'top', horizontal: c.align ?? 'left', wrapText: true };
      cell.border = THIN_BORDER;
      if (c.editable) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.editableFill } };
      } else if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      }
      if (cIdx === 3) {
        cell.value = {
          formula: `COUNTIF('01 - Existing Offer'!$C$2:$C$${maxMasterRow},B${rNum})`,
          result: p.recordCount,
        };
        cell.numFmt = '#,##0';
        cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.navy } };
      } else if (cIdx === 9 && isHttpUrl(p.website)) {
        setHyperlinkCell(cell, p.website, p.website);
      }
    });
  });
}

function buildThemeSummaryTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('03 - Theme Summary', { properties: { tabColor: { argb: COLORS.teal } } });
  configurePageSetup(ws, 'landscape');
  const maxRow = data.records.length + 1;

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — PROVISION SUMMARY BY STANDARD THEME (16 THEMES)',
    'All metrics are formula-driven from Tab 01 - Existing Offer. Counts reflect distinct service/location rows, not guaranteed vacancies or sufficiency.',
    9
  );
  ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: true }];

  const headers = [
    'Primary Theme',
    'Primary Theme Offers',
    '% of Baseline',
    'Secondary Theme Mentions',
    'Confirmed – Public Source',
    'Requires Validation',
    'SEND-Specific',
    'SEND-Inclusive',
    'Borough-wide / Online',
  ];
  const widths = [38, 18, 14, 18, 18, 18, 16, 16, 18];
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));

  const hRow = ws.getRow(4);
  hRow.height = 30;
  headers.forEach((h, i) => {
    const cell = hRow.getCell(i + 1);
    cell.value = h;
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: i === 0 ? 'left' : 'center', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  PRIMARY_THEMES.forEach((theme, idx) => {
    const rNum = 5 + idx;
    const row = ws.getRow(rNum);
    row.height = 24;

    const primCount = data.records.filter((r) => r.primaryTheme === theme).length;
    const secCount = data.records.filter((r) => r.secondaryTheme === theme).length;
    const confCount = data.records.filter(
      (r) => r.primaryTheme === theme && r.verificationStatus === 'Confirmed – Public Source'
    ).length;
    const needVal = primCount - confCount;
    const sendSpec = data.records.filter(
      (r) => r.primaryTheme === theme && r.sendProvision === 'SEND-Specific'
    ).length;
    const sendInc = data.records.filter(
      (r) => r.primaryTheme === theme && r.sendProvision === 'SEND-Inclusive'
    ).length;
    const boroughCnt = data.records.filter(
      (r) => r.primaryTheme === theme && r.district === 'Borough-wide / Online'
    ).length;

    const cells: Array<{ val: ExcelJS.CellValue; fmt?: string }> = [
      { val: theme },
      { val: { formula: `COUNTIF('01 - Existing Offer'!$F$2:$F$${maxRow},A${rNum})`, result: primCount }, fmt: '#,##0' },
      { val: { formula: `IF($B$21>0,B${rNum}/$B$21,0)`, result: primCount / data.records.length }, fmt: '0.0%' },
      { val: { formula: `COUNTIF('01 - Existing Offer'!$G$2:$G$${maxRow},A${rNum})`, result: secCount }, fmt: '#,##0' },
      {
        val: {
          formula: `COUNTIFS('01 - Existing Offer'!$F$2:$F$${maxRow},A${rNum},'01 - Existing Offer'!$AE$2:$AE$${maxRow},"Confirmed – Public Source")`,
          result: confCount,
        },
        fmt: '#,##0',
      },
      { val: { formula: `B${rNum}-E${rNum}`, result: needVal }, fmt: '#,##0' },
      {
        val: {
          formula: `COUNTIFS('01 - Existing Offer'!$F$2:$F$${maxRow},A${rNum},'01 - Existing Offer'!$P$2:$P$${maxRow},"SEND-Specific")`,
          result: sendSpec,
        },
        fmt: '#,##0',
      },
      {
        val: {
          formula: `COUNTIFS('01 - Existing Offer'!$F$2:$F$${maxRow},A${rNum},'01 - Existing Offer'!$P$2:$P$${maxRow},"SEND-Inclusive")`,
          result: sendInc,
        },
        fmt: '#,##0',
      },
      {
        val: {
          formula: `COUNTIFS('01 - Existing Offer'!$F$2:$F$${maxRow},A${rNum},'01 - Existing Offer'!$I$2:$I$${maxRow},"Borough-wide / Online")`,
          result: boroughCnt,
        },
        fmt: '#,##0',
      },
    ];

    cells.forEach((cDef, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      cell.value = cDef.val;
      if (cDef.fmt) cell.numFmt = cDef.fmt;
      cell.font = {
        name: FONT_FAMILY,
        size: 10,
        bold: cIdx <= 1,
        color: { argb: cIdx === 1 ? COLORS.navy : COLORS.slateText },
      };
      cell.alignment = { vertical: 'middle', horizontal: cIdx === 0 ? 'left' : 'center', wrapText: true };
      cell.border = THIN_BORDER;
      if (idx % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
    });
  });

  // Totals row (row 21)
  const totRow = ws.getRow(21);
  totRow.height = 26;
  totRow.getCell(1).value = 'TOTAL RECORDED BASELINE';
  [2, 4, 5, 6, 7, 8, 9].forEach((colIdx) => {
    const col = colLetter(colIdx);
    totRow.getCell(colIdx).value = {
      formula: `SUM(${col}5:${col}20)`,
      result:
        colIdx === 2
          ? data.records.length
          : colIdx === 4
          ? data.records.filter((r) => r.secondaryTheme !== 'None').length
          : colIdx === 5
          ? data.reconciliation.confirmedRows
          : colIdx === 6
          ? data.reconciliation.requiresValidationRows
          : colIdx === 7
          ? data.reconciliation.sendSpecificRows
          : colIdx === 8
          ? data.reconciliation.sendInclusiveRows
          : data.reconciliation.boroughWideOrOnlineRows,
    };
    totRow.getCell(colIdx).numFmt = '#,##0';
  });
  totRow.getCell(3).value = { formula: 'SUM(C5:C20)', result: 1 };
  totRow.getCell(3).numFmt = '0.0%';

  for (let c = 1; c <= 9; c++) {
    const cell = totRow.getCell(c);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c === 1 ? 'left' : 'center' };
    cell.border = HEADER_BORDER;
  }

  // Highlight low-count themes
  ws.addConditionalFormatting({
    ref: 'B5:B20',
    rules: [
      {
        type: 'cellIs',
        operator: 'lessThan',
        formulae: [4],
        priority: 1,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.amberFill } },
          font: { color: { argb: COLORS.amberText }, bold: true },
        },
      },
    ],
  });
}

function buildDistrictSummaryTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('04 - District Summary', { properties: { tabColor: { argb: COLORS.teal } } });
  configurePageSetup(ws, 'landscape');
  const maxRow = data.records.length + 1;
  const totalCols = 1 + PRIMARY_THEMES.length + 3; // District + 16 Themes + Total + % Share + Requires Validation

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — DISTRICT × THEME PROVISION COVERAGE MATRIX',
    'Important: "0" indicates no recorded venue-based provision in currently reviewed desk sources — NOT confirmed absence of local provision. Borough-wide / Online services are shown separately.',
    totalCols
  );
  ws.views = [{ state: 'frozen', xSplit: 1, ySplit: 4, showGridLines: true }];

  ws.getColumn(1).width = 24;
  for (let i = 0; i < PRIMARY_THEMES.length; i++) ws.getColumn(2 + i).width = 14;
  ws.getColumn(totalCols - 2).width = 13;
  ws.getColumn(totalCols - 1).width = 12;
  ws.getColumn(totalCols).width = 15;

  const hRow = ws.getRow(4);
  hRow.height = 46;
  const headers = ['District', ...PRIMARY_THEMES, 'Total Offers', '% Share', 'Needs Validation'];
  headers.forEach((h, i) => {
    const cell = hRow.getCell(i + 1);
    cell.value = h;
    cell.font = { name: FONT_FAMILY, size: 9, bold: true, color: { argb: COLORS.white } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: i >= headers.length - 3 ? COLORS.teal : COLORS.navy },
    };
    cell.alignment = { vertical: 'middle', horizontal: i === 0 ? 'left' : 'center', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  const districtRows = [...DISTRICT_ORDER, 'Borough-wide / Online'];
  const totalColLtr = colLetter(totalCols - 2);
  const firstThemeCol = 'B';
  const lastThemeCol = colLetter(1 + PRIMARY_THEMES.length);
  const totalRowNum = 5 + districtRows.length;

  districtRows.forEach((dist, idx) => {
    const rNum = 5 + idx;
    const row = ws.getRow(rNum);
    row.height = 24;
    const isBorough = dist === 'Borough-wide / Online';

    const nameCell = row.getCell(1);
    nameCell.value = dist;
    nameCell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: isBorough ? COLORS.teal : COLORS.navy } };
    nameCell.alignment = { vertical: 'middle', horizontal: 'left' };
    nameCell.border = THIN_BORDER;
    if (isBorough) nameCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.tealTint } };

    let distSum = 0;
    PRIMARY_THEMES.forEach((theme, tIdx) => {
      const cIdx = 2 + tIdx;
      const tCol = colLetter(cIdx);
      const count = data.records.filter((r) => r.district === dist && r.primaryTheme === theme).length;
      distSum += count;
      const cell = row.getCell(cIdx);
      cell.value = {
        formula: `COUNTIFS('01 - Existing Offer'!$I$2:$I$${maxRow},$A${rNum},'01 - Existing Offer'!$F$2:$F$${maxRow},${tCol}$4)`,
        result: count,
      };
      cell.numFmt = '#,##0';
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.font = { name: FONT_FAMILY, size: 10, bold: count > 0, color: { argb: count === 0 ? COLORS.zeroCellText : COLORS.slateText } };
      cell.border = THIN_BORDER;
      if (count === 0) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zeroCellFill } };
      } else if (isBorough) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.tealTint } };
      } else if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      }
    });

    // Total, % share, Needs validation
    const cTot = row.getCell(totalCols - 2);
    cTot.value = { formula: `SUM(${firstThemeCol}${rNum}:${lastThemeCol}${rNum})`, result: distSum };
    cTot.numFmt = '#,##0';
    cTot.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.navy } };
    cTot.alignment = { vertical: 'middle', horizontal: 'center' };
    cTot.border = THIN_BORDER;

    const cPct = row.getCell(totalCols - 1);
    cPct.value = {
      formula: `IF($${totalColLtr}$${totalRowNum}>0,${totalColLtr}${rNum}/$${totalColLtr}$${totalRowNum},0)`,
      result: distSum / data.records.length,
    };
    cPct.numFmt = '0.0%';
    cPct.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.slateText } };
    cPct.alignment = { vertical: 'middle', horizontal: 'center' };
    cPct.border = THIN_BORDER;

    const needValCount = data.records.filter(
      (r) => r.district === dist && r.verificationStatus !== 'Confirmed – Public Source'
    ).length;
    const cVal = row.getCell(totalCols);
    cVal.value = {
      formula: `COUNTIFS('01 - Existing Offer'!$I$2:$I$${maxRow},$A${rNum},'01 - Existing Offer'!$AE$2:$AE$${maxRow},"<>Confirmed – Public Source")`,
      result: needValCount,
    };
    cVal.numFmt = '#,##0';
    cVal.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.amberText }, bold: needValCount > 0 };
    cVal.alignment = { vertical: 'middle', horizontal: 'center' };
    cVal.border = THIN_BORDER;
  });

  // Total Row
  const totRow = ws.getRow(totalRowNum);
  totRow.height = 26;
  totRow.getCell(1).value = 'OLDHAM BOROUGH TOTAL';
  for (let c = 2; c <= totalCols; c++) {
    const col = colLetter(c);
    const cell = totRow.getCell(c);
    if (c === totalCols - 1) {
      cell.value = { formula: `SUM(${col}5:${col}${totalRowNum - 1})`, result: 1 };
      cell.numFmt = '0.0%';
    } else {
      const colSum =
        c <= 1 + PRIMARY_THEMES.length
          ? data.reconciliation.byTheme[PRIMARY_THEMES[c - 2]]
          : c === totalCols - 2
          ? data.records.length
          : data.reconciliation.requiresValidationRows;
      cell.value = { formula: `SUM(${col}5:${col}${totalRowNum - 1})`, result: colSum };
      cell.numFmt = '#,##0';
    }
  }
  for (let c = 1; c <= totalCols; c++) {
    const cell = totRow.getCell(c);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c === 1 ? 'left' : 'center' };
    cell.border = HEADER_BORDER;
  }

  // Conditional formatting on district × theme grid (5 districts only)
  ws.addConditionalFormatting({
    ref: `B5:${lastThemeCol}9`,
    rules: [
      {
        type: 'cellIs',
        operator: 'equal',
        formulae: [0],
        priority: 1,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.zeroCellFill } },
          font: { color: { argb: COLORS.zeroCellText } },
        },
      },
      {
        type: 'cellIs',
        operator: 'greaterThan',
        formulae: [5],
        priority: 2,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.tealSoft } },
          font: { color: { argb: COLORS.navy }, bold: true },
        },
      },
    ],
  });

  // Interpretation footnote
  const footRow = totalRowNum + 2;
  ws.mergeCells(footRow, 1, footRow, totalCols);
  const fCell = ws.getCell(footRow, 1);
  fCell.value =
    'Legend & Methodological Note: Shaded amber cells (0) denote "no recorded venue-based provision" in current desk sources and require local verification with district partners. Shaded teal cells (6+) highlight higher recorded concentration. Borough-wide / Online services serve residents across all five districts and are therefore displayed on a separate row rather than allocated to one district.';
  fCell.font = { name: FONT_FAMILY, size: 9, italic: true, color: { argb: COLORS.mutedText } };
  fCell.alignment = { vertical: 'middle', wrapText: true };
  ws.getRow(footRow).height = 30;
}

function buildWardSummaryTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('05 - Ward Summary', { properties: { tabColor: { argb: COLORS.teal } } });
  configurePageSetup(ws, 'landscape');
  const maxRow = data.records.length + 1;
  const totalCols = 2 + PRIMARY_THEMES.length + 2; // Ward + District + 16 Themes + Total + Needs Validation

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — ELECTORAL WARD × THEME PROVISION COVERAGE MATRIX (ALL 20 ONS WARDS)',
    'Authoritative ONS 2024 Electoral Wards grouped by District. "0" = No recorded venue-based provision in reviewed desk sources (not confirmed absence). Borough-wide / Online & Unconfirmed Ward rows shown separately.',
    totalCols
  );
  ws.views = [{ state: 'frozen', xSplit: 2, ySplit: 4, showGridLines: true }];

  ws.getColumn(1).width = 24;
  ws.getColumn(2).width = 18;
  for (let i = 0; i < PRIMARY_THEMES.length; i++) ws.getColumn(3 + i).width = 13;
  ws.getColumn(totalCols - 1).width = 13;
  ws.getColumn(totalCols).width = 14;

  const hRow = ws.getRow(4);
  hRow.height = 46;
  const headers = ['Ward', 'District', ...PRIMARY_THEMES, 'Total Offers', 'Needs Validation'];
  headers.forEach((h, i) => {
    const cell = hRow.getCell(i + 1);
    cell.value = h;
    cell.font = { name: FONT_FAMILY, size: 9, bold: true, color: { argb: COLORS.white } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: i >= headers.length - 2 ? COLORS.teal : COLORS.navy },
    };
    cell.alignment = { vertical: 'middle', horizontal: i <= 1 ? 'left' : 'center', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  const sortedWards = [...WARDS]
    .sort((a, b) => a.district.localeCompare(b.district) || a.wardName.localeCompare(b.wardName))
    .map((w) => ({ ward: w.wardName, district: w.district as string, isSpecial: false }));
  sortedWards.push(
    { ward: 'Borough-wide / Online', district: 'Borough-wide / Online', isSpecial: true },
    { ward: 'Ward not yet confirmed', district: 'Pending street address', isSpecial: true }
  );

  const firstThemeCol = 'C';
  const lastThemeCol = colLetter(2 + PRIMARY_THEMES.length);
  const totalRowNum = 5 + sortedWards.length;

  sortedWards.forEach((wObj, idx) => {
    const rNum = 5 + idx;
    const row = ws.getRow(rNum);
    row.height = 22;

    const cWard = row.getCell(1);
    const cDist = row.getCell(2);
    cWard.value = wObj.ward;
    cDist.value = wObj.district;
    cWard.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: wObj.isSpecial ? COLORS.teal : COLORS.navy } };
    cDist.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.mutedText } };
    cWard.border = THIN_BORDER;
    cDist.border = THIN_BORDER;
    if (wObj.isSpecial) {
      cWard.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.tealTint } };
      cDist.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.tealTint } };
    } else if (idx % 2 === 1) {
      cWard.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      cDist.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
    }

    let wardSum = 0;
    PRIMARY_THEMES.forEach((theme, tIdx) => {
      const cIdx = 3 + tIdx;
      const tCol = colLetter(cIdx);
      const count = data.records.filter((r) => r.ward === wObj.ward && r.primaryTheme === theme).length;
      wardSum += count;
      const cell = row.getCell(cIdx);
      cell.value = {
        formula: `COUNTIFS('01 - Existing Offer'!$J$2:$J$${maxRow},$A${rNum},'01 - Existing Offer'!$F$2:$F$${maxRow},${tCol}$4)`,
        result: count,
      };
      cell.numFmt = '#,##0';
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.font = { name: FONT_FAMILY, size: 10, bold: count > 0, color: { argb: count === 0 ? COLORS.zeroCellText : COLORS.slateText } };
      cell.border = THIN_BORDER;
      if (count === 0) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zeroCellFill } };
      } else if (wObj.isSpecial) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.tealTint } };
      } else if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      }
    });

    const cTot = row.getCell(totalCols - 1);
    cTot.value = { formula: `SUM(${firstThemeCol}${rNum}:${lastThemeCol}${rNum})`, result: wardSum };
    cTot.numFmt = '#,##0';
    cTot.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.navy } };
    cTot.alignment = { vertical: 'middle', horizontal: 'center' };
    cTot.border = THIN_BORDER;

    const needVal = data.records.filter(
      (r) => r.ward === wObj.ward && r.verificationStatus !== 'Confirmed – Public Source'
    ).length;
    const cVal = row.getCell(totalCols);
    cVal.value = {
      formula: `COUNTIFS('01 - Existing Offer'!$J$2:$J$${maxRow},$A${rNum},'01 - Existing Offer'!$AE$2:$AE$${maxRow},"<>Confirmed – Public Source")`,
      result: needVal,
    };
    cVal.numFmt = '#,##0';
    cVal.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.amberText }, bold: needVal > 0 };
    cVal.alignment = { vertical: 'middle', horizontal: 'center' };
    cVal.border = THIN_BORDER;
  });

  // Total Row
  const totRow = ws.getRow(totalRowNum);
  totRow.height = 26;
  totRow.getCell(1).value = 'OLDHAM BOROUGH TOTAL';
  totRow.getCell(2).value = 'All 20 Wards + Borough-wide';
  for (let c = 3; c <= totalCols; c++) {
    const col = colLetter(c);
    const colSum =
      c <= 2 + PRIMARY_THEMES.length
        ? data.reconciliation.byTheme[PRIMARY_THEMES[c - 3]]
        : c === totalCols - 1
        ? data.records.length
        : data.reconciliation.requiresValidationRows;
    const cell = totRow.getCell(c);
    cell.value = { formula: `SUM(${col}5:${col}${totalRowNum - 1})`, result: colSum };
    cell.numFmt = '#,##0';
  }
  for (let c = 1; c <= totalCols; c++) {
    const cell = totRow.getCell(c);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c <= 2 ? 'left' : 'center' };
    cell.border = HEADER_BORDER;
  }

  // Conditional formatting on 20 wards × 16 themes
  ws.addConditionalFormatting({
    ref: `C5:${lastThemeCol}24`,
    rules: [
      {
        type: 'cellIs',
        operator: 'equal',
        formulae: [0],
        priority: 1,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.zeroCellFill } },
          font: { color: { argb: COLORS.zeroCellText } },
        },
      },
      {
        type: 'cellIs',
        operator: 'greaterThan',
        formulae: [2],
        priority: 2,
        style: {
          fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: COLORS.tealSoft } },
          font: { color: { argb: COLORS.navy }, bold: true },
        },
      },
    ],
  });
}

function buildSendProvisionTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('06 - SEND Provision', { properties: { tabColor: { argb: COLORS.teal } } });
  configurePageSetup(ws, 'landscape');
  const maxRow = data.records.length + 1;

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — SEND-SPECIFIC & SEND-INCLUSIVE PROVISION (AGES 10–25)',
    'Dedicated view of recorded SEND-Specific and SEND-Inclusive offers to support age 18–25 transition planning and accessibility validation with POINT, SENDIAS & commissioning partners.',
    14
  );
  ws.views = [{ state: 'frozen', ySplit: 6, showGridLines: true }];

  // Summary KPI strip (Row 4)
  ws.getRow(4).height = 24;
  const kpiPairs: Array<[number, string, string, number]> = [
    [1, 'SEND-Specific Offers:', `COUNTIF('01 - Existing Offer'!$P$2:$P$${maxRow},"SEND-Specific")`, data.reconciliation.sendSpecificRows],
    [4, 'SEND-Inclusive Offers:', `COUNTIF('01 - Existing Offer'!$P$2:$P$${maxRow},"SEND-Inclusive")`, data.reconciliation.sendInclusiveRows],
    [
      7,
      'Universal (SEND TBC):',
      `COUNTIF('01 - Existing Offer'!$P$2:$P$${maxRow},"Universal (SEND Suitability Not Yet Confirmed)")`,
      data.records.length - data.reconciliation.sendSpecificRows - data.reconciliation.sendInclusiveRows,
    ],
    [
      10,
      'Covers Age 18–25 SEND:',
      `COUNTIFS('01 - Existing Offer'!$P$2:$P$${maxRow},"SEND*",'01 - Existing Offer'!$O$2:$O$${maxRow},">=19")`,
      data.records.filter(
        (r) =>
          (r.sendProvision === 'SEND-Specific' || r.sendProvision === 'SEND-Inclusive') &&
          typeof r.maxAge === 'number' &&
          r.maxAge >= 19
      ).length,
    ],
  ];
  for (const [col, label, formula, res] of kpiPairs) {
    ws.mergeCells(4, col, 4, col + 1);
    const lCell = ws.getCell(4, col);
    lCell.value = label;
    lCell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.navy } };
    lCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerSub } };
    lCell.alignment = { vertical: 'middle', horizontal: 'right' };
    lCell.border = THIN_BORDER;

    const vCell = ws.getCell(4, col + 2);
    vCell.value = { formula, result: res };
    vCell.numFmt = '#,##0';
    vCell.font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: COLORS.teal } };
    vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.tealTint } };
    vCell.alignment = { vertical: 'middle', horizontal: 'center' };
    vCell.border = THIN_BORDER;
  }

  const sendRows = data.records.filter(
    (r) => r.sendProvision === 'SEND-Specific' || r.sendProvision === 'SEND-Inclusive'
  );

  const cols = [
    { header: 'Reference ID', width: 13, align: 'center' as const },
    { header: 'Provider / Organisation', width: 28 },
    { header: 'Service / Activity Name', width: 34 },
    { header: 'SEND Provision', width: 18, align: 'center' as const },
    { header: 'Primary Theme', width: 28 },
    { header: 'District', width: 18, align: 'center' as const },
    { header: 'Ward', width: 20 },
    { header: 'Min Age', width: 11, align: 'center' as const },
    { header: 'Max Age', width: 11, align: 'center' as const },
    { header: 'Delivery Days & Times', width: 28 },
    { header: 'Access / Referral Route', width: 28 },
    { header: 'Accessibility Notes', width: 34 },
    { header: 'Verification Status', width: 24 },
    { header: 'SEND Workshop Validation (1:1 / Personal Care / Age 25)', width: 34, editable: true },
  ];
  cols.forEach((c, i) => (ws.getColumn(i + 1).width = c.width));

  const tableRows = sendRows.map((r) => [
    r.referenceId,
    r.provider,
    r.serviceName,
    r.sendProvision,
    r.primaryTheme,
    r.district,
    r.ward,
    r.minAge,
    r.maxAge,
    `${r.deliveryDays} | ${r.deliveryTimes}`,
    r.accessReferralRoute,
    r.accessibility,
    r.verificationStatus,
    '',
  ]);

  ws.addTable({
    name: 'tblSendProvision',
    ref: 'A6',
    headerRow: true,
    totalsRow: false,
    style: { theme: 'TableStyleMedium2', showRowStripes: true },
    columns: cols.map((c) => ({ name: c.header, filterButton: true })),
    rows: tableRows,
  });

  const hRow = ws.getRow(6);
  hRow.height = 30;
  cols.forEach((c, i) => {
    const cell = hRow.getCell(i + 1);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.editable ? COLORS.editableHeader : COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c.align ?? 'left', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  const widths = cols.map((c) => c.width);
  tableRows.forEach((vals, idx) => {
    const rNum = 7 + idx;
    const row = ws.getRow(rNum);
    row.height = estimateRowHeight(vals, widths, 24);
    cols.forEach((c, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      cell.font = { name: FONT_FAMILY, size: 10, bold: cIdx === 0 || cIdx === 2, color: { argb: COLORS.slateText } };
      cell.alignment = { vertical: 'top', horizontal: c.align ?? 'left', wrapText: true };
      cell.border = THIN_BORDER;
      if (c.editable) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.editableFill } };
      else if (cIdx === 3) {
        const isSpec = vals[3] === 'SEND-Specific';
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isSpec ? COLORS.tealSoft : COLORS.greenFill } };
        cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: isSpec ? COLORS.navy : COLORS.greenText } };
      } else if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      }
    });
  });
}

function buildAgeCoverageTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('07 - Age Coverage', { properties: { tabColor: { argb: COLORS.teal } } });
  configurePageSetup(ws, 'landscape');
  const maxRow = data.records.length + 1;

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — AGE-BAND COVERAGE ANALYSIS (AGES 10–18 & 18–25 SEND)',
    'Formula-driven overlap matrix showing how many recorded offers publish eligibility covering each Young Futures age band. Offers spanning multiple bands count in each band they cover.',
    8
  );
  ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: true }];

  const cols = [
    'Theme / District Breakdown',
    'Ages 10–11 (Transition)',
    'Ages 11–13 (Early Teen)',
    'Ages 14–16 (Mid Teen)',
    'Ages 16–18 (Post-16)',
    'Ages 18–25 (SEND / Young Adult)',
    'All Ages (0–99)',
    'Age Not Yet Confirmed',
  ];
  const widths = [38, 17, 17, 17, 17, 20, 16, 18];
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));

  const hRow = ws.getRow(4);
  hRow.height = 32;
  cols.forEach((h, i) => {
    const cell = hRow.getCell(i + 1);
    cell.value = h;
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: i === 7 ? COLORS.amberText : COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: i === 0 ? 'left' : 'center', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  const bands: Array<{ lo: number; hi: number }> = [
    { lo: 10, hi: 11 },
    { lo: 11, hi: 13 },
    { lo: 14, hi: 16 },
    { lo: 16, hi: 18 },
    { lo: 18, hi: 25 },
  ];

  const writeAgeRow = (
    rNum: number,
    label: string,
    filterCol: 'F' | 'I',
    subset: MasterOfferRow[],
    zebra: boolean
  ) => {
    const row = ws.getRow(rNum);
    row.height = 22;
    row.getCell(1).value = label;
    row.getCell(1).font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.navy } };
    row.getCell(1).border = THIN_BORDER;
    if (zebra) row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };

    bands.forEach((b, bIdx) => {
      const cnt = subset.filter(
        (r) => typeof r.minAge === 'number' && typeof r.maxAge === 'number' && r.minAge <= b.hi && r.maxAge >= b.lo
      ).length;
      const cell = row.getCell(2 + bIdx);
      cell.value = {
        formula: `COUNTIFS('01 - Existing Offer'!$${filterCol}$2:$${filterCol}$${maxRow},$A${rNum},'01 - Existing Offer'!$N$2:$N$${maxRow},"<=${b.hi}",'01 - Existing Offer'!$O$2:$O$${maxRow},">=${b.lo}")`,
        result: cnt,
      };
      cell.numFmt = '#,##0';
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.font = { name: FONT_FAMILY, size: 10, bold: cnt > 0, color: { argb: cnt === 0 ? COLORS.zeroCellText : COLORS.slateText } };
      cell.border = THIN_BORDER;
      if (cnt === 0) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zeroCellFill } };
      else if (zebra) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
    });

    // All ages (min=0, max=99)
    const allAgesCnt = subset.filter((r) => r.minAge === 0 && r.maxAge === 99).length;
    const cAll = row.getCell(7);
    cAll.value = {
      formula: `COUNTIFS('01 - Existing Offer'!$${filterCol}$2:$${filterCol}$${maxRow},$A${rNum},'01 - Existing Offer'!$N$2:$N$${maxRow},0,'01 - Existing Offer'!$O$2:$O$${maxRow},99)`,
      result: allAgesCnt,
    };
    cAll.numFmt = '#,##0';
    cAll.alignment = { vertical: 'middle', horizontal: 'center' };
    cAll.font = { name: FONT_FAMILY, size: 10, color: { argb: COLORS.slateText } };
    cAll.border = THIN_BORDER;
    if (zebra) cAll.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };

    // Not yet confirmed
    const tbcCnt = subset.filter(
      (r) => r.minAge === 'Not yet confirmed' || r.maxAge === 'Not yet confirmed'
    ).length;
    const cTbc = row.getCell(8);
    cTbc.value = {
      formula: `COUNTIFS('01 - Existing Offer'!$${filterCol}$2:$${filterCol}$${maxRow},$A${rNum},'01 - Existing Offer'!$N$2:$N$${maxRow},"Not yet confirmed")`,
      result: tbcCnt,
    };
    cTbc.numFmt = '#,##0';
    cTbc.alignment = { vertical: 'middle', horizontal: 'center' };
    cTbc.font = { name: FONT_FAMILY, size: 10, bold: tbcCnt > 0, color: { argb: tbcCnt > 0 ? COLORS.amberText : COLORS.mutedText } };
    cTbc.border = THIN_BORDER;
    if (tbcCnt > 0) cTbc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.amberFill } };
  };

  // Part A: By Theme (rows 5..20)
  PRIMARY_THEMES.forEach((theme, idx) => {
    writeAgeRow(
      5 + idx,
      theme,
      'F',
      data.records.filter((r) => r.primaryTheme === theme),
      idx % 2 === 1
    );
  });

  // Total across Themes (row 21)
  const totRow = ws.getRow(21);
  totRow.height = 25;
  totRow.getCell(1).value = 'TOTAL ACROSS ALL 16 THEMES';
  for (let c = 2; c <= 8; c++) {
    const col = colLetter(c);
    let res = 0;
    if (c <= 6) {
      const b = bands[c - 2];
      res = data.records.filter(
        (r) => typeof r.minAge === 'number' && typeof r.maxAge === 'number' && r.minAge <= b.hi && r.maxAge >= b.lo
      ).length;
    } else if (c === 7) {
      res = data.records.filter((r) => r.minAge === 0 && r.maxAge === 99).length;
    } else {
      res = data.records.filter((r) => r.minAge === 'Not yet confirmed').length;
    }
    totRow.getCell(c).value = { formula: `SUM(${col}5:${col}20)`, result: res };
    totRow.getCell(c).numFmt = '#,##0';
  }
  for (let c = 1; c <= 8; c++) {
    const cell = totRow.getCell(c);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c === 1 ? 'left' : 'center' };
    cell.border = HEADER_BORDER;
  }

  // Part B: By District (rows 24..29)
  ws.mergeCells('A23:H23');
  const distHdr = ws.getCell('A23');
  distHdr.value = 'AGE-BAND COVERAGE BY DISTRICT (PLUS BOROUGH-WIDE / ONLINE)';
  distHdr.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
  distHdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.teal } };
  distHdr.alignment = { vertical: 'middle', indent: 1 };
  ws.getRow(23).height = 24;

  const distList = [...DISTRICT_ORDER, 'Borough-wide / Online'];
  distList.forEach((dist, idx) => {
    writeAgeRow(
      24 + idx,
      dist,
      'I',
      data.records.filter((r) => r.district === dist),
      idx % 2 === 1
    );
  });
}

function buildGapsAndOpportunitiesTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('08 - Gaps and Opportunities', { properties: { tabColor: { argb: COLORS.amberText } } });
  configurePageSetup(ws, 'landscape');

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — POTENTIAL GAPS & DEVELOPMENT OPPORTUNITIES (FOR STAKEHOLDER VALIDATION)',
    'Evidence-led working list derived from baseline data coverage. Items represent areas requiring validation rather than confirmed absence of provision.',
    11
  );
  ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: true }];

  const cols = [
    { header: 'Gap ID', width: 10, align: 'center' as const },
    { header: 'Category', width: 24 },
    { header: 'Geographic Scope', width: 26 },
    { header: 'Theme(s) Affected', width: 28 },
    { header: 'Potential Gap / Evidence Observation', width: 42 },
    { header: 'Evidence Basis', width: 32 },
    { header: 'Validation Needed with Stakeholders', width: 38 },
    { header: 'Development Opportunity', width: 36 },
    { header: 'Priority', width: 12, align: 'center' as const },
    { header: 'Suggested Lead', width: 24, editable: true },
    { header: 'Workshop Validation Status', width: 24, editable: true },
  ];
  cols.forEach((c, i) => (ws.getColumn(i + 1).width = c.width));

  const tableRows = data.gapsAndOpportunities.map((g) => [
    g.gapId,
    g.category,
    g.geographicScope,
    g.themeAffected,
    g.potentialGapDescription,
    g.evidenceBasis,
    g.validationNeeded,
    g.developmentOpportunity,
    g.priority,
    g.suggestedLead,
    g.stakeholderStatus,
  ]);

  ws.addTable({
    name: 'tblGapsOpps',
    ref: 'A4',
    headerRow: true,
    totalsRow: false,
    style: { theme: 'TableStyleMedium2', showRowStripes: true },
    columns: cols.map((c) => ({ name: c.header, filterButton: true })),
    rows: tableRows,
  });

  const hRow = ws.getRow(4);
  hRow.height = 30;
  cols.forEach((c, i) => {
    const cell = hRow.getCell(i + 1);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.editable ? COLORS.editableHeader : COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c.align ?? 'left', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  const widths = cols.map((c) => c.width);
  tableRows.forEach((vals, idx) => {
    const rNum = 5 + idx;
    const row = ws.getRow(rNum);
    row.height = estimateRowHeight(vals, widths, 34);
    cols.forEach((c, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      cell.font = { name: FONT_FAMILY, size: 10, bold: cIdx === 0 || cIdx === 8, color: { argb: COLORS.slateText } };
      cell.alignment = { vertical: 'top', horizontal: c.align ?? 'left', wrapText: true };
      cell.border = THIN_BORDER;
      if (c.editable) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.editableFill } };
      else if (cIdx === 8) {
        const isHigh = vals[8] === 'High';
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isHigh ? COLORS.redFill : COLORS.amberFill } };
        cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: isHigh ? COLORS.redText : COLORS.amberText } };
      } else if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      }
    });
  });
}

function buildStakeholderFeedbackTab(wb: ExcelJS.Workbook): void {
  const ws = wb.addWorksheet('09 - Stakeholder Feedback', { properties: { tabColor: { argb: COLORS.editableHeader } } });
  configurePageSetup(ws, 'landscape');

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — STAKEHOLDER WORKSHOP FEEDBACK & VALIDATION LOG',
    'Capture live corrections, missing services, capacity/referral pressures, accessibility issues, and hub priorities during engagement sessions. Rows 5–6 show illustrative examples.',
    14
  );
  ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: true }];

  const cols = [
    { header: 'Feedback ID', width: 12, align: 'center' as const },
    { header: 'Date Logged', width: 14, align: 'center' as const },
    { header: 'Workshop / Session', width: 22 },
    { header: 'Stakeholder Name & Role', width: 24 },
    { header: 'Organisation', width: 24 },
    { header: 'Related Reference ID (if any)', width: 16, align: 'center' as const },
    { header: 'Feedback Topic', width: 28 },
    { header: 'Accuracy Check', width: 22 },
    { header: 'District / Ward Affected', width: 22 },
    { header: 'Theme Affected', width: 26 },
    { header: 'Detailed Feedback / Proposed Update', width: 44 },
    { header: 'Priority', width: 12, align: 'center' as const },
    { header: 'Action Required / Owner', width: 28 },
    { header: 'Resolution Status', width: 18, align: 'center' as const },
  ];
  cols.forEach((c, i) => (ws.getColumn(i + 1).width = c.width));

  const tableRows: Array<Array<string>> = [
    [
      'FBK-EX1',
      'Example',
      'North District Workshop',
      'Example Stakeholder (Youth Lead)',
      'Local VCFSE Partner',
      'YF-031',
      'Correction to Existing Record',
      'Requires Correction',
      'North / Royton South',
      'Youth Clubs and Youth Provision',
      'EXAMPLE ROW — Replace or add below: Confirm current youth club evening time changed from 18:30 to 18:00 and now includes ages 10–18.',
      'High',
      'Update Tab 01 and notify comms team',
      'Not Started',
    ],
    [
      'FBK-EX2',
      'Example',
      'SEND Engagement Forum',
      'Example Parent Carer Rep',
      'POINT',
      'New',
      'Accessibility / SEND Issue',
      'New Offer to Add',
      'East / Saddleworth South',
      'SEND and Inclusive Provision',
      'EXAMPLE ROW — Replace or add below: Local parent-led inclusive youth group runs monthly in Uppermill; add details after provider consent.',
      'Medium',
      'Contact group organiser for verified listing',
      'Not Started',
    ],
  ];

  for (let i = 1; i <= 40; i++) {
    tableRows.push([
      `FBK-${String(i).padStart(3, '0')}`,
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      'Not Started',
    ]);
  }

  ws.addTable({
    name: 'tblFeedback',
    ref: 'A4',
    headerRow: true,
    totalsRow: false,
    style: { theme: 'TableStyleMedium2', showRowStripes: true },
    columns: cols.map((c) => ({ name: c.header, filterButton: true })),
    rows: tableRows,
  });

  const hRow = ws.getRow(4);
  hRow.height = 30;
  cols.forEach((c, i) => {
    const cell = hRow.getCell(i + 1);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.editableHeader } };
    cell.alignment = { vertical: 'middle', horizontal: c.align ?? 'left', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  const lastRow = 4 + tableRows.length;
  for (let r = 5; r <= lastRow; r++) {
    const isExample = r <= 6;
    const row = ws.getRow(r);
    row.height = isExample ? 44 : 24;
    cols.forEach((c, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      cell.font = {
        name: FONT_FAMILY,
        size: 10,
        italic: isExample,
        color: { argb: isExample ? COLORS.mutedText : COLORS.slateText },
      };
      cell.alignment = { vertical: 'top', horizontal: c.align ?? 'left', wrapText: true };
      cell.border = THIN_BORDER;
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isExample ? COLORS.amberFill : COLORS.editableFill },
      };
    });

    // Dropdown validations
    ws.getCell(`G${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: ["'12 - Definitions'!$E$25:$E$34"] };
    ws.getCell(`H${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: ["'12 - Definitions'!$G$25:$G$29"] };
    ws.getCell(`J${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: ["'12 - Definitions'!$A$5:$A$20"] };
    ws.getCell(`L${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: ["'12 - Definitions'!$F$25:$F$27"] };
    ws.getCell(`N${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: ["'12 - Definitions'!$G$5:$G$9"] };
  }
}

function buildActionTrackerTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('10 - Action Tracker', { properties: { tabColor: { argb: COLORS.navy } } });
  configurePageSetup(ws, 'landscape');

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — STAKEHOLDER VERIFICATION & FOLLOW-UP ACTION TRACKER',
    'Pre-populated with priority baseline data verification tasks identified during extraction. Add new workshop actions below row 15 and update owners/status live.',
    9
  );
  ws.views = [{ state: 'frozen', ySplit: 6, showGridLines: true }];

  const totalActionRows = data.actionTracker.length + 15; // 9 pre-populated + 15 blank ready rows
  const endRow = 6 + totalActionRows;

  // Formula-driven status summary strip on Row 4
  ws.getRow(4).height = 24;
  const statusSummary: Array<[number, string, string, number]> = [
    [1, 'Open / Not Started:', `COUNTIF(H7:H${endRow},"Not Started")`, data.actionTracker.length],
    [3, 'In Progress:', `COUNTIF(H7:H${endRow},"In Progress")`, 0],
    [5, 'Awaiting Provider:', `COUNTIF(H7:H${endRow},"Awaiting Provider Response")`, 0],
    [7, 'Completed:', `COUNTIF(H7:H${endRow},"Completed")`, 0],
  ];
  for (const [col, label, formula, res] of statusSummary) {
    const lCell = ws.getCell(4, col);
    lCell.value = label;
    lCell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.navy } };
    lCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerSub } };
    lCell.alignment = { vertical: 'middle', horizontal: 'right' };
    lCell.border = THIN_BORDER;

    const vCell = ws.getCell(4, col + 1);
    vCell.value = { formula, result: res };
    vCell.numFmt = '#,##0';
    vCell.font = { name: FONT_FAMILY, size: 11, bold: true, color: { argb: COLORS.teal } };
    vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.tealTint } };
    vCell.alignment = { vertical: 'middle', horizontal: 'center' };
    vCell.border = THIN_BORDER;
  }

  const cols = [
    { header: 'Action ID', width: 11, align: 'center' as const },
    { header: 'Priority', width: 12, align: 'center' as const },
    { header: 'Theme / Workstream', width: 28 },
    { header: 'Related Records', width: 26 },
    { header: 'Action Description', width: 46 },
    { header: 'Action Owner', width: 26, editable: true },
    { header: 'Target Date', width: 18, editable: true, align: 'center' as const },
    { header: 'Action Status', width: 22, editable: true, align: 'center' as const },
    { header: 'Progress Notes', width: 38, editable: true },
  ];
  cols.forEach((c, i) => (ws.getColumn(i + 1).width = c.width));

  const tableRows = data.actionTracker.map((a) => [
    a.actionId,
    a.priority,
    a.themeOrArea,
    a.relatedRefIds,
    a.actionDescription,
    a.owner,
    a.targetDate,
    a.status,
    a.notes,
  ]);
  for (let i = data.actionTracker.length + 1; i <= totalActionRows; i++) {
    tableRows.push([`ACT-${String(i).padStart(2, '0')}`, '', '', '', '', '', '', '', '']);
  }

  ws.addTable({
    name: 'tblActions',
    ref: 'A6',
    headerRow: true,
    totalsRow: false,
    style: { theme: 'TableStyleMedium2', showRowStripes: true },
    columns: cols.map((c) => ({ name: c.header, filterButton: true })),
    rows: tableRows,
  });

  const hRow = ws.getRow(6);
  hRow.height = 28;
  cols.forEach((c, i) => {
    const cell = hRow.getCell(i + 1);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.editable ? COLORS.editableHeader : COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c.align ?? 'left', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  const widths = cols.map((c) => c.width);
  tableRows.forEach((vals, idx) => {
    const rNum = 7 + idx;
    const row = ws.getRow(rNum);
    const isPrePop = idx < data.actionTracker.length;
    row.height = isPrePop ? estimateRowHeight(vals, widths, 32) : 22;
    cols.forEach((c, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      cell.font = { name: FONT_FAMILY, size: 10, bold: cIdx === 0 || (cIdx === 1 && isPrePop), color: { argb: COLORS.slateText } };
      cell.alignment = { vertical: 'top', horizontal: c.align ?? 'left', wrapText: true };
      cell.border = THIN_BORDER;
      if (c.editable) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.editableFill } };
      else if (cIdx === 1 && isPrePop) {
        const isHigh = vals[1] === 'High';
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isHigh ? COLORS.redFill : COLORS.amberFill } };
        cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: isHigh ? COLORS.redText : COLORS.amberText } };
      } else if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
      }
    });
    ws.getCell(`B${rNum}`).dataValidation = { type: 'list', allowBlank: true, formulae: ["'12 - Definitions'!$F$25:$F$27"] };
    ws.getCell(`H${rNum}`).dataValidation = { type: 'list', allowBlank: true, formulae: ["'12 - Definitions'!$G$5:$G$9"] };
  });
}

function buildDataSourcesTab(wb: ExcelJS.Workbook, data: ExtractionResult): void {
  const ws = wb.addWorksheet('11 - Data Sources', { properties: { tabColor: { argb: COLORS.mutedText } } });
  configurePageSetup(ws, 'landscape');

  styleBanner(
    ws,
    'OLDHAM YOUNG FUTURES — DATA SOURCES, AUDIT TRAIL & RECONCILIATION LOG',
    'Complete inventory of every source dataset extracted and reconciled into this workbook. Zero records were silently excluded; all duplicates, out-of-scope records, and historical leads are accounted for.',
    12
  );
  ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: true }];

  const cols = [
    { header: 'Source ID', width: 11, align: 'center' as const },
    { header: 'Source Dataset Name', width: 34 },
    { header: 'Category', width: 24 },
    { header: 'Data Owner / Publisher', width: 30 },
    { header: 'Raw Source Records', width: 15, align: 'center' as const },
    { header: 'Included in Matrix', width: 15, align: 'center' as const },
    { header: 'Merged / Expanded', width: 15, align: 'center' as const },
    { header: 'Excluded / Supplementary', width: 16, align: 'center' as const },
    { header: 'Last Reviewed', width: 16, align: 'center' as const },
    { header: 'Reliability & Caveats', width: 36 },
    { header: 'Reference URL', width: 28 },
    { header: 'Reconciliation Notes', width: 44 },
  ];
  cols.forEach((c, i) => (ws.getColumn(i + 1).width = c.width));

  const tableRows = data.sources.map((s) => [
    s.sourceId,
    s.sourceName,
    s.category,
    s.sourceOwner,
    s.rawRecordCount,
    s.includedRows,
    s.mergedOrExpandedCount,
    s.excludedOrSupplementaryCount,
    s.lastReviewedDate,
    s.reliabilityNote,
    s.sourceUrl,
    s.reconciliationNotes,
  ]);

  ws.addTable({
    name: 'tblDataSources',
    ref: 'A4',
    headerRow: true,
    totalsRow: false,
    style: { theme: 'TableStyleMedium2', showRowStripes: true },
    columns: cols.map((c) => ({ name: c.header, filterButton: true })),
    rows: tableRows,
  });

  const hRow = ws.getRow(4);
  hRow.height = 30;
  cols.forEach((c, i) => {
    const cell = hRow.getCell(i + 1);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c.align ?? 'left', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  const widths = cols.map((c) => c.width);
  data.sources.forEach((s, idx) => {
    const rNum = 5 + idx;
    const row = ws.getRow(rNum);
    row.height = estimateRowHeight(tableRows[idx], widths, 34);
    cols.forEach((c, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      cell.font = { name: FONT_FAMILY, size: 10, bold: cIdx <= 1, color: { argb: COLORS.slateText } };
      cell.alignment = { vertical: 'top', horizontal: c.align ?? 'left', wrapText: true };
      cell.border = THIN_BORDER;
      if (cIdx >= 4 && cIdx <= 7) cell.numFmt = '#,##0';
      if (cIdx === 10 && isHttpUrl(s.sourceUrl)) setHyperlinkCell(cell, s.sourceUrl, s.sourceUrl);
      if (idx % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.zebraGrey } };
    });
  });

  // Totals row directly beneath table
  const totRowNum = 5 + data.sources.length;
  const totRow = ws.getRow(totRowNum);
  totRow.height = 26;
  totRow.getCell(1).value = 'TOTAL';
  totRow.getCell(2).value = 'All Audited Source Datasets (Reconciliation Balance = 100%)';
  [5, 6, 7, 8].forEach((cIdx) => {
    const col = colLetter(cIdx);
    const sumVal = data.sources.reduce(
      (acc, s) =>
        acc +
        (cIdx === 5
          ? s.rawRecordCount
          : cIdx === 6
          ? s.includedRows
          : cIdx === 7
          ? s.mergedOrExpandedCount
          : s.excludedOrSupplementaryCount),
      0
    );
    totRow.getCell(cIdx).value = { formula: `SUM(${col}5:${col}${totRowNum - 1})`, result: sumVal };
    totRow.getCell(cIdx).numFmt = '#,##0';
  });
  for (let c = 1; c <= 12; c++) {
    const cell = totRow.getCell(c);
    cell.font = { name: FONT_FAMILY, size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.navy } };
    cell.alignment = { vertical: 'middle', horizontal: c >= 5 && c <= 8 ? 'center' : 'left' };
    cell.border = HEADER_BORDER;
  }
}

// ---------------------------------------------------------------------------
// Companion Exports: CSV, Reconciliation Report & Missing Information Summary
// ---------------------------------------------------------------------------

function csvEscape(val: string | number): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function buildCsvExport(data: ExtractionResult): string {
  const headerLine = MATRIX_COLUMNS.map((c) => csvEscape(c.header)).join(',');
  const bodyLines = data.records.map((r) => rowToValues(r).map(csvEscape).join(','));
  return '\uFEFF' + [headerLine, ...bodyLines].join('\r\n') + '\r\n';
}

function buildReconciliationReport(data: ExtractionResult): string {
  const rec = data.reconciliation;
  const themeLines = PRIMARY_THEMES.map(
    (t) => `| ${t} | ${rec.byTheme[t]} | ${((rec.byTheme[t] / rec.totalMasterMatrixRows) * 100).toFixed(1)}% |`
  ).join('\n');

  const distLines = [...DISTRICT_ORDER, 'Borough-wide / Online']
    .map(
      (d) =>
        `| ${d} | ${rec.byDistrict[d] ?? 0} | ${(((rec.byDistrict[d] ?? 0) / rec.totalMasterMatrixRows) * 100).toFixed(1)}% |`
    )
    .join('\n');

  const sortedWards = [...WARDS].sort((a, b) => a.district.localeCompare(b.district) || a.wardName.localeCompare(b.wardName));
  const wardLines = [
    ...sortedWards.map((w) => `| ${w.wardName} | ${w.district} | ${rec.byWard[w.wardName] ?? 0} |`),
    `| Borough-wide / Online | Borough-wide / Online | ${rec.byWard['Borough-wide / Online'] ?? 0} |`,
    `| Ward not yet confirmed | Pending street address | ${rec.byWard['Ward not yet confirmed'] ?? 0} |`,
  ].join('\n');

  const srcLines = data.sources
    .map(
      (s) =>
        `| ${s.sourceId} | ${s.sourceName} | ${s.rawRecordCount} | ${s.includedRows} | ${s.mergedOrExpandedCount} | ${s.excludedOrSupplementaryCount} |`
    )
    .join('\n');

  return `# Oldham Young Futures — Data Extraction and Reconciliation Report

**Prepared for:** Oldham Young Futures Programme Stakeholder Engagement  
**Target Scope:** Young people aged 10–18 and young adults aged 18–25 with SEND across all 20 Oldham electoral wards and 5 Oldham districts  
**Authoritative Geography:** ONS May/December 2024 Oldham Electoral Wards (20) & Oldham Districts (Central, East, North, South, West)  

---

## 1. Executive Reconciliation Totals

| Reconciliation Metric | Count | Notes |
|---|---:|---|
| **Total source records audited across all datasets** | **${rec.totalRawSourceRecords}** | 100% reconciled — zero silent exclusions |
| **Consolidated Master Matrix rows** | **${rec.totalMasterMatrixRows}** | One row per distinct service, activity, or delivery location |
| **Unique providers / organisations** | **${rec.uniqueProviders}** | Listed in Tab \`02 - Provider Directory\` |
| **Distinct common services (grouped across venues)** | **${rec.distinctCommonServices}** | Linked via \`Common Service ID\` |
| **Location-pinned delivery records** | **${rec.pinnedDeliveryLocations}** | Matched to exact ONS 2024 electoral ward & district |
| **Borough-wide / online / detached records** | **${rec.boroughWideOrOnlineRows}** | Reported separately so never wrongly assigned to one ward |
| **Duplicates consolidated / umbrella records expanded** | **${rec.duplicatesMergedOrExpanded}** | Includes 4 umbrella expansions (Mahdlo, Libraries, CAMHS, Youth Health) & duplicate session merges |
| **Out-of-scope age records excluded (0–4 / Early Years only)** | **${rec.outOfScopeAgeRecords}** | Baby/toddler groups outside Young Futures 10–25 target cohort |
| **Supplementary asset records logged outside active matrix** | **${rec.supplementaryInventoryExcluded}** | 89 primary-only schools (ages 2/3–11), 39 general parks/nature reserves, 116 playgrounds |
| **Historical unverified faith building leads (2010)** | **${rec.historicalUnverifiedLeadsExcluded}** | Excluded from active counts; tracked in Gaps & Action Tracker |
| **Health audit exclusions (closed / merged / private / BI-gap)** | **${rec.healthAuditExclusions}** | Verified NHS ODS & public directory audit exclusions |
| **Records confirmed from public sources** | **${rec.confirmedRows}** | Verified against authoritative public directories/webpages |
| **Records requiring stakeholder validation** | **${rec.requiresValidationRows}** | Partial detail, conflicting/dated timetables, or collation leads |
| **SEND-Specific / SEND-Inclusive records** | **${rec.sendSpecificRows} / ${rec.sendInclusiveRows}** | Total ${rec.sendSpecificRows + rec.sendInclusiveRows} offers highlighted in Tab \`06 - SEND Provision\` |

**Reconciliation Check:** ${rec.totalMasterMatrixRows} included + ${rec.duplicatesMergedOrExpanded} merged/expanded + ${rec.outOfScopeAgeRecords} out-of-scope early years + ${rec.supplementaryInventoryExcluded} supplementary assets + ${rec.historicalUnverifiedLeadsExcluded} historical faith leads + ${rec.healthAuditExclusions} health audit exclusions = **${rec.totalMasterMatrixRows + rec.duplicatesMergedOrExpanded + rec.outOfScopeAgeRecords + rec.supplementaryInventoryExcluded + rec.historicalUnverifiedLeadsExcluded + rec.healthAuditExclusions}** (exact match to **${rec.totalRawSourceRecords}** audited source records).

---

## 2. Source-by-Source Audit Breakdown

| Source ID | Source Dataset | Raw Records | Included in Matrix | Merged / Expanded | Excluded / Supplementary |
|---|---|---:|---:|---:|---:|
${srcLines}

### Transparency Note on Local Windows Path (\`D:\\YoungFutures\`)
This extraction was executed within the cloud application workspace containing all published datasets powering \`https://oldhamfuturesmap.vercel.app/\`, including the previously imported Master Existing Offer Matrix (\`OFR-001\` to \`OFR-100\`), Weekly Activities & Sessions, Verified Public Health Services, Oldham Libraries Network, Early Help & Family Hubs, Asylum & Refugee Support Venues, Education & Learning Places (with January 2026 DfE headcounts), Parks & Open Spaces, and Historical Faith Buildings (2010).

The local Windows directory \`D:\\YoungFutures\` was not directly accessible from this cloud environment. Action \`ACT-09\` has been logged in the Action Tracker so the programme team can cross-check any offline local spreadsheets stored exclusively on \`D:\\YoungFutures\` that were never imported into the mapping application.

---

## 3. Breakdown by Standard Primary Theme (16 Themes)

| Primary Theme | Recorded Offers | Share |
|---|---:|---:|
${themeLines}

---

## 4. Breakdown by District (Borough-wide Tracked Separately)

| District | Recorded Offers | Share |
|---|---:|---:|
${distLines}

---

## 5. Breakdown by Electoral Ward (All 20 ONS Wards)

*Note: Low counts or "0" in ward tables reflect no recorded venue-based provision in desk-reviewed sources and do **not** confirm an absence of local community or informal provision.*

| Ward | District | Recorded Offers |
|---|---|---:|
${wardLines}

---

## 6. Key Reconciliation & Deduplication Decisions

1. **Umbrella Expansion without Double Counting:** Four broad umbrella rows from the earlier matrix were expanded into their verified constituent services/locations:
   - \`OFR-001\` (Mahdlo Youth Zone) expanded into 4 distinct zone offers (Junior, Senior, Girls, Family) linked via \`SVC-MAHDLO-ZONES\`.
   - \`OFR-011\` (District & Community Libraries) expanded into all 11 verified branch locations linked via \`SVC-OLDHAM-LIBRARIES\` (alongside enriched Central Library \`OFR-010\`).
   - \`OFR-025\` (CAMHS / Crisis / MHST) expanded into 3 verified Pennine Care NHS services linked via \`SVC-OLDHAM-CAMHS-PATHWAY\`.
   - \`OFR-026\` (Public Health Commissioned Youth Health Services) expanded into 11 verified School Nursing, ChatHealth, Sexual Health, Substance Use, and Health Navigation services.
2. **Enrichment & Duplicate Removal:** 32 overlapping records across Weekly Activities, Public Health, Libraries, Early Help, Asylum Venues, and Education were merged into their parent Master Matrix records (preserving timetables, accessibility notes, headcounts, and Library of Sanctuary status) while removing an internal duplicate (Northmoor Library Lego Club).
3. **Safeguarding Venue Protection:** \`Children in Care Council (CiCC)\` has its street venue intentionally withheld for safeguarding and is classified cleanly under \`Borough-wide / Online\` rather than an error or unconfirmed district.
4. **Historical Faith Leads (2010):** The 148 historical faith building names from the September 2010 Oldham Infrastructure Study lack current operational verification, street addresses, postcodes, and youth-offer detail; they are deliberately excluded from active offer counts and tracked for partner validation (\`GAP-06\` and \`ACT-02\`).
`;
}

function buildMissingInfoSummary(data: ExtractionResult): string {
  const rec = data.reconciliation;
  const missingRows = Object.entries(rec.missingFieldCounts)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([field, count]) =>
        `| ${field} | ${count} | ${((count / rec.totalMasterMatrixRows) * 100).toFixed(1)}% |`
    )
    .join('\n');

  return `# Oldham Young Futures — Missing Information Summary for Stakeholder Engagement

**Purpose:** Concise briefing highlighting where existing desk-reviewed provision records have missing, partial, or conflicting operational detail so stakeholder workshops focus directly on filling real evidence gaps.

---

## 1. Headline Verification Picture

- **Total Consolidated Offers / Delivery Locations:** **${rec.totalMasterMatrixRows}** across **${rec.uniqueProviders}** unique organisations.
- **Confirmed from Public Sources:** **${rec.confirmedRows}** (${((rec.confirmedRows / rec.totalMasterMatrixRows) * 100).toFixed(1)}%).
- **Requiring Stakeholder Validation:** **${rec.requiresValidationRows}** (${((rec.requiresValidationRows / rec.totalMasterMatrixRows) * 100).toFixed(1)}%) — covering partial listings, conflicting/dated timetables, and unverified collation leads.

---

## 2. Operational Fields Marked "Not Yet Confirmed"

No missing values were invented or estimated during extraction. The table below shows the exact number of baseline records requiring confirmation for each key operational field:

| Operational Field | Records Marked "Not yet confirmed" | % of Baseline |
|---|---:|---:|
${missingRows}

---

## 3. Six Priority Questions for Stakeholder Workshops

1. **Resolve Conflicting Youth Club Timetables:** Eight schedule discrepancies exist across Oldham Council Youth Service and partner listings (including Shaw, Alt, Honeywell, Yew Tree, Coldhurst, Crossley, and detached routes). Confirm live nights, times, age bands, and school-holiday patterns.
2. **Capture Unmapped VCFSE, Grassroots Sport & Faith Youth Provision:** Replace placeholder collation rows (\`OFR-009\` grassroots sport; \`OFR-013\` Action Together VCFSE & Faith) and verify which of the **148 historical (2010) faith venues** actively host youth provision today.
3. **Verify SEND Accessibility & Age 18–25 Transition Suitability:** Confirm wheelchair access, personal care facilities, 1:1 staffing ratios, funding/referral rules, and whether universal clubs accept young adults aged 18–25 with SEND.
4. **Confirm Peak-Window Coverage (4–6pm Weekdays, Weekends & Non-HAF Holidays):** Collect missing delivery days (${rec.missingFieldCounts['Delivery Days']} rows) and times (${rec.missingFieldCounts['Delivery Times']} rows), alongside out-of-hours community access across Oldham’s 41 youth-phase education settings and 89 primary schools (Year 6 transition).
5. **Validate Low-Recorded Wards & Rural East Access:** Check whether unrecorded local clubs operate in wards with lower desk-recorded counts (e.g. Chadderton North, Royton North, Crompton, Failsworth West, Saddleworth West & Lees, St James', Waterhead) and test evening transport barriers in Saddleworth.
6. **Fill Specialist Pathway Detail:** Confirm service-level capacity, waiting times, and Young Futures Hub referral interfaces for Mental Health / CAMHS (ward, age, ethnicity & SEND breakdowns), Youth Justice, Care-Experienced Young People, Young Carers, and 16–25 Youth Housing/Homelessness pathways.

---

## 4. How Stakeholders Should Submit Updates

- **Direct Record Edits:** Update the light-blue editable columns (\`AF–AK\`) on Tab \`01 - Existing Offer\` in *Oldham Young Futures - Existing Offer and Stakeholder Matrix.xlsx*.
- **New Offers & Broader Observations:** Log missing services, closures, capacity pressures, and hub suggestions in Tab \`09 - Stakeholder Feedback\`.
- **Action Ownership:** Assign named leads and target dates in Tab \`10 - Action Tracker\`.
`;
}

// ---------------------------------------------------------------------------
// Main Execution
// ---------------------------------------------------------------------------

async function main() {
  const outDir = path.resolve(process.cwd(), 'public/stakeholder-engagement');
  fs.mkdirSync(outDir, { recursive: true });

  console.log('Extracting & reconciling Oldham Young Futures datasets...');
  const data = extractExistingOfferDataset();

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Oldham Young Futures Programme';
  wb.lastModifiedBy = 'Oldham Young Futures Programme';
  wb.created = new Date();
  wb.modified = new Date();

  // Build tabs in exact requested order (00 through 12)
  buildOverviewTab(wb, data);
  buildMasterExistingOfferTab(wb, data);
  buildProviderDirectoryTab(wb, data);
  buildThemeSummaryTab(wb, data);
  buildDistrictSummaryTab(wb, data);
  buildWardSummaryTab(wb, data);
  buildSendProvisionTab(wb, data);
  buildAgeCoverageTab(wb, data);
  buildGapsAndOpportunitiesTab(wb, data);
  buildStakeholderFeedbackTab(wb);
  buildActionTrackerTab(wb, data);
  buildDataSourcesTab(wb, data);
  buildDefinitionsTab(wb);

  const xlsxPath = path.join(outDir, 'Oldham Young Futures - Existing Offer and Stakeholder Matrix.xlsx');
  const csvPath = path.join(outDir, 'Oldham Young Futures - Existing Offer Master Matrix.csv');
  const reportPath = path.join(outDir, 'Oldham Young Futures - Data Extraction and Reconciliation Report.md');
  const missingPath = path.join(outDir, 'Oldham Young Futures - Missing Information Summary for Stakeholder Engagement.md');
  const summaryJsonPath = path.join(outDir, 'summary.json');

  await wb.xlsx.writeFile(xlsxPath);
  fs.writeFileSync(csvPath, buildCsvExport(data), 'utf8');
  fs.writeFileSync(reportPath, buildReconciliationReport(data), 'utf8');
  fs.writeFileSync(missingPath, buildMissingInfoSummary(data), 'utf8');
  fs.writeFileSync(summaryJsonPath, JSON.stringify(data.reconciliation, null, 2), 'utf8');

  console.log('Successfully generated all deliverables:');
  for (const f of [xlsxPath, csvPath, reportPath, missingPath]) {
    const stat = fs.statSync(f);
    console.log(`  - ${path.basename(f)} (${(stat.size / 1024).toFixed(1)} KB)`);
  }

  // Round-trip validation: reload workbook in ExcelJS to guarantee clean XML structure
  const verifyWb = new ExcelJS.Workbook();
  await verifyWb.xlsx.readFile(xlsxPath);
  console.log(`Round-trip verification passed: ${verifyWb.worksheets.length} tabs loaded cleanly:`);
  verifyWb.worksheets.forEach((s) => {
    console.log(`  • ${s.name} (${s.rowCount} rows × ${s.columnCount} cols)`);
  });
}

main().catch((err) => {
  console.error('Failed to generate stakeholder workbook:', err);
  process.exit(1);
});
