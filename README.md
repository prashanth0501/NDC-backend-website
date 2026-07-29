# NDC Website

Official website for **Nagarjuna Degree College (NDC)** — a full-stack web application consisting of a Next.js frontend and a Strapi-powered content backend.

🔗 **Live Site:** https://ndc-torii.vercel.app/

## 📖 Overview

This repository contains the complete source code for the NDC Website project, composed of two independent applications:
 
| Project | Description |
|---|---|
| `ndc-web-main` | Next.js (App Router) frontend that renders all public-facing pages |


The frontend currently reads all content from static JSON files checked into `ndc-web-main/data-export/` rather than fetching from the CMS at request time. Content edited in the Strapi admin panel will not appear on the live site until the JSON export is regenerated and the frontend is rebuilt/redeployed. See [`DEVELOPER.md`](./DEVELOPER.md) for the full breakdown of pages, the CMS → static-JSON migration, and the shared `GlobalBanner` / `ui/` design system.

## ✨ Features

- 40+ page routes covering Home, About, Admissions, Alumni, Departments, Activities, Research, Library, Gallery, Blog, and more
- Shared design system (Button, Card, PageBanner, SectionHeading, Reveal, etc.) for a consistent look across pages
- Unified `GlobalBanner` component used across all major sections
- Live Contact Us and Apply Now forms that submit directly to the CMS
- Fully statically prerendered pages for fast performance, sourced from a versioned JSON export
- Responsive, animated UI built with Framer Motion and a shared navy/orange visual language

## 🛠️ Tech Stack

**Frontend (`ndc-web-main`)**
- Next.js 15 / React 19
- Tailwind CSS & Emotion
- Mantine, Framer Motion, Lucide React, Tabler Icons, FontAwesome
- React Hook Form
- Vercel Analytics & Speed Insights



## 📁 Repository Structure

    NDC-WEBSITE/
 
    ├── ndc-web-main/      # Next.js frontend (public website)
    │   └── data-export/   # Static JSON snapshot of CMS content
    ├── DEVELOPER.md       # In-depth developer notes and migration history
    └── README.md

## 🚀 Getting Started

**Prerequisites:** Node.js v18+


**Frontend (Web)**
```bash
cd ndc-web-main
npm install
npm run dev
```

## 📝 Updating Content

Because the frontend reads from a static export rather than the live CMS, publishing content changes requires editing content in Strapi, regenerating the JSON export in `ndc-web-main/data-export/`, and rebuilding/redeploying the frontend. There is currently no automated refresh pipeline for this.

## 📄 Documentation

For a detailed history of architecture decisions and the UI redesign, see [`DEVELOPER.md`](./DEVELOPER.md).

## 👥 Maintainers

Maintained by Jayanth and contributors.

## 📝 Latest Changes

**Refactor Admin Pages to Use EditorLayout and Tab Navigation**

This commit introduces a major UI consistency update across the admin panel, transitioning multiple page editors from stacked or collapsible sections to a unified tab-based layout.

Key changes include:
- Introduced `EditorLayout` and `TabCardSpec` across all major content editing pages.
- Replaced the legacy `CollapsibleSection` and vertically stacked `Panel` UI with a cleaner, horizontal tab-based navigation system (`tabKey` state).
- Standardized the use of `SectionHead` inside individual tab panels for better context and consistent aesthetics.
- Updated `PageEditor.tsx` (the generic editor) to use `EditorLayout`.
- Refactored specific, custom page editors to use tabs instead of stacked panels:
  - `AboutNdcPage.tsx`: Divided into Banner, Overview, Vision/Mission, Quality Policy, Milestones, and Affiliation sections.
  - `ActivitiesOverviewPage.tsx`: Separated Banner and Activity Cells sections.
  - `ActivityCellDetailPage.tsx`: Tabulated Banner, About/Overview, Faculty, Objectives, Activities list, and Gallery.
  - `AdmissionsPage.tsx`: Organized into Banner, How to Apply, and Eligibility tabs.
  - `AlumniPage.tsx`: Split into Banner, President's Message, Office Bearers, and Notable Alumni tabs.
  - `DepartmentsOverviewPage.tsx`: Separated into Banner and Departments list tabs.
  - `IicPage.tsx`: Resolved a parsing error in the JSX fragment structure and migrated to the tabbed layout.
  - `IqacPage.tsx`: Broken into Banner, About IQAC, Objectives, Functions, and Committee tabs.
  - `LibraryPage.tsx`: Categorized into Banner, About, Objectives, Advisory Committee, Sections, and E-Resources tabs.
  - `SamasthiPage.tsx`: Restructured into Banner, About, Features, Testimonials, Guidelines, and Useful Links tabs.
  - `SportsPage.tsx`: Organized into Banner, Vision/Mission, Director's Message, and Gallery tabs.

This structural refactor greatly improves usability for administrators by reducing vertical scrolling on content-heavy pages and ensuring a more predictable, modern editing experience that aligns with our shared design system.
