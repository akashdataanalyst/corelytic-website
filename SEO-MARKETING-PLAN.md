# Corelytic Technologies — SEO & Marketing Plan

Live site: https://akashdataanalyst.github.io/corelytic-website/

## 1. On-page SEO (done inside the website)

On-page SEO is everything **on your own pages** that helps Google understand them.

| Item | Status | Where |
|---|---|---|
| Unique `<title>` and meta description on every page | ✅ | each `.html` `<head>` |
| One clear `<h1>` per page, logical `<h2>` sections | ✅ | all pages |
| Canonical URL (avoids duplicate-content issues) | ✅ | `<link rel="canonical">` |
| Open Graph + Twitter cards (nice previews on WhatsApp, LinkedIn, X) | ✅ | `og:*`, `twitter:*` tags |
| Structured data (schema.org) | ✅ | Home: `ProfessionalService` + `WebSite` · Services/Industries: `Service` + `BreadcrumbList` · FAQs: `FAQPage` |
| `sitemap.xml` with all 16 pages + `robots.txt` | ✅ | root folder |
| Image `alt` text, lazy loading, async decoding | ✅ | all photos |
| Internal linking (services ↔ industries ↔ home) | ✅ | "Best for" strips, related cards, nav |
| Mobile-friendly, fast (no heavy frameworks) | ✅ | plain HTML/CSS/JS |
| Custom 404 page | ✅ | `404.html` |

### Target keywords per page
| Page | Primary keyword | Supporting keywords |
|---|---|---|
| Home | ERP implementation company India | ERPNext, Odoo, Zoho, Salesforce consultant |
| services/erpnext | ERPNext implementation India | ERPNext partner, Tally to ERPNext migration, ERPNext GST |
| services/odoo | Odoo implementation India | Odoo customisation, Odoo community vs enterprise |
| services/zoho | Zoho implementation services | Zoho One setup, Zoho Books GST, Zoho CRM consultant |
| services/salesforce | Salesforce consulting India | Sales Cloud implementation, Salesforce admin support |
| services/aws-cloud | ERPNext / Odoo hosting on AWS | AWS migration, managed cloud services |
| services/custom-apps | Custom business app development | Frappe app development, API integration |
| services/excel-automation | Excel automation services | VBA macro developer, Power Query, Google Sheets automation |
| services/analytics | Power BI dashboard development | Looker Studio dashboard, MIS dashboard |
| industries/* | ERP for {industry} | ERP software for {industry} India |

> Tip: Don't use "official partner" wording unless you hold the partnership — Google and customers both check.

## 2. Off-page SEO (done outside the website) — your to-do list

Off-page SEO is about **other websites and platforms trusting and linking to you**.

**Week 1 (setup)**
- [ ] Google Search Console → add the site → submit `sitemap.xml`
- [ ] Bing Webmaster Tools → import from Search Console
- [ ] Google Business Profile (category: *Software company* / *Business management consultant*)
- [ ] LinkedIn Company Page (link the website, post weekly)

**Month 1 (listings & backlinks)**
- [ ] List on Clutch, GoodFirms, DesignRush, Sulekha, JustDial, IndiaMART
- [ ] ERPNext / Frappe forum + Odoo community: answer questions with your profile link
- [ ] Apply for official partner programmes (Frappe, Odoo, Zoho) — then you can say "partner"
- [ ] Ask every happy client for a Google review and a LinkedIn recommendation

**Ongoing (content marketing)**
- [ ] 2 blog posts / month (e.g. "Tally to ERPNext migration checklist", "ERPNext vs Odoo for manufacturers")
- [ ] Case studies with real (permitted) client results — add to industry pages
- [ ] Short LinkedIn / YouTube videos showing dashboards and workflows

## 3. Analytics (recommended next)
- Google Analytics 4: create a property, then paste the GA4 tag before `</head>` on every page
- Track the contact-form submit and WhatsApp button clicks as conversions

## 4. Future-ready structure
- When you buy a domain (e.g. `corelytic.in`): add a `CNAME` file, then find-and-replace `akashdataanalyst.github.io/corelytic-website` with the new domain in all files (canonical, sitemap, robots, schema).
- Shared styles/scripts for service & industry pages live in `assets/sections.css` and `assets/sections.js`.
- Add a `blog/` folder for articles; link each article to the relevant service page.
