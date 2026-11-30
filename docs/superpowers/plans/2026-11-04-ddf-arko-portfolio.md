# DDF ARKO Portfolio Implementation Plan

> Execute this document-authoring plan inline. User approved the portrait 10-page direction and requested immediate production on 2026-11-04. This is an evidence portfolio, with no website source changes or deployment.

**Goal:** Produce a refined, evidence-based DDF organization portfolio for an ARKO application.

**Architecture:** Use existing DDF archive metadata and original photographs/posters, corroborated by public institutional records. Author an A4 portrait PDF with a consistent editorial grid and embedded SUIT fonts. Render every page for visual inspection.

**Tech Stack:** Python, ReportLab, Pillow, Poppler, pypdf/pdfplumber.

## Global Constraints

- One PDF, maximum 10 pages, less than 100 MB.
- Applicant: DDF organization; do not substitute an individual artist portfolio.
- Document representative activity during 2021-2026, including date and DDF role.
- SUIT for all authored text; preserve original typography inside evidence images.
- White background, black text, generous margins, documentary images, restrained rules.
- Preserve original assets and all unrelated existing repository changes.
- Do not invent totals, awards, attendance, partners, legal registration, or roles.
- Keep public announcements distinct from proof of completed activity.
- Add readable source labels and clickable links.

## Approved Direction and Page Structure

1. DDF identity, short introduction and representative photograph.
2. 2021-2026 activity timeline and evidence page pointers.
3. 2021 exhibition records and archival evidence.
4. 2022 media exchange and Artwall community project.
5. 2023 SHOWCASE / Swiss Pavilion related program.
6. 2023-2024 Peer-up emerging-artist program.
7. 2025 community and technical workshops.
8. 2025 open portfolio and linked solo exhibitions.
9. 2025-2026 GB Artist Focus cooperation and exhibition evidence.
10. Source index, credits and organization contact.

## Tasks

- [x] Verify dates, roles, assets and public sources; select representative images.
- [x] Author the portfolio and retain a reproducible source under output/pdf/.
- [x] Render every page, fix visual defects, verify fonts, page count, size and links.

## Completion Evidence

- A4 portrait, exactly 10 pages, approximately 16.1 MB.
- SUIT Regular, Medium, SemiBold, Bold and ExtraBold embedded with Unicode maps.
- All 10 pages rendered and visually inspected. Authored element overlap and text bounds checks pass.
- Four retired public URLs removed from the PDF; associated references now link to the evidence reproduced inside the PDF.
- Final build, asset provenance, source index and verification reports retained under `output/pdf/ddf-arko-source/`.

## Validation

- `pypdf.PdfReader`: exactly 10 pages; no encryption; links point to actual sources.
- `pdfplumber`: searchable Korean text, annual dates, named projects, page bounds.
- `pdffonts`: embedded SUIT subsets for all authored body/display text.
- `pdftoppm`: inspect all 10 pages at readable resolution, plus a contact sheet.
- File bytes less than 100000000.
