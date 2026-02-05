# 🔥 Blaze Campaign Generator

**AI-powered multi-channel marketing campaign generator**  
Built for Blaze Ignite - Generate complete campaigns for Email, Facebook, Google, and Website from a single product URL.

---

## ✨ FEATURES

### 🎯 Multi-Channel Campaign Generation
- **📧 Email Campaigns** - Full sequences with subject lines, body copy, CTAs
- **📘 Facebook Ads** - Primary text, headlines, targeting, funnel stages
- **🔍 Google Ads** - Search headlines, descriptions, keywords, Performance Max
- **🌐 Website Copy** - Hero sections, product descriptions, CTAs

### 🖼️ AI Image Generation
- **Auto-scraped images** from product URLs
- **AI-generated creatives** via Nano Banana
- **Multiple styles** (lifestyle, studio, dramatic, luxury)

### 🔌 Integrations
- **Omnisend** - Multi-brand email publishing (DRAFT mode)
- **Shopify** - Website copy publishing directly to store
- **Nano Banana** - User-brings-own-key image generation

### 🎨 Design Philosophy
- **Simplicity first** - Inspired by Notion, Figma, Canva
- **4-step wizard** - URL → Images → Settings → Results
- **Copy-to-clipboard** - Easy export
- **Multiple versions** - A/B/C testing ready

---

## 🚀 QUICK START

### Installation
```bash
# Clone repository
git clone https://github.com/blaze9246/blaze-campaign-generator.git
cd blaze-campaign-generator

# Install dependencies
npm install

# Start server
npm start
```

### Usage
1. Open `http://localhost:3000`
2. Enter product URL
3. Select images
4. Configure settings
5. Generate campaign

---

## 📁 PROJECT STRUCTURE

```
blaze-campaign-generator/
├── backend/
│   ├── scrapers/
│   │   └── ecommerce-scraper.js    # URL scraping
│   ├── ai/
│   │   └── campaign-generator.js   # AI generation
│   ├── integrations/
│   │   ├── omnisend-api.js         # Email publishing
│   │   ├── shopify-api.js          # Website publishing
│   │   └── nano-banana-api.js      # Image generation
│   └── server.js                   # Express server
├── frontend/
│   └── index.html                  # Web UI
├── training-data/                  # AI training materials
└── package.json
```

---

## 🔧 API ENDPOINTS

### Core
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/scrape` | Scrape product URL |
| POST | `/api/generate` | Generate campaign |
| POST | `/api/generate-images` | Generate AI images |

### Omnisend
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/omnisend/add-brand` | Add brand API key |
| POST | `/api/omnisend/publish` | Publish campaign |

### Shopify
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/shopify/add-store` | Add store credentials |
| GET | `/api/shopify/products/:storeId` | Get products |
| POST | `/api/shopify/publish-copy` | Publish copy |

### Nano Banana
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/nanobanana/add-key` | Add API key |
| GET | `/api/nanobanana/prompts/:type` | Get prompts |

---

## 🧠 AI TRAINING

### Experts Included (14+)
- **Russell Brunson** - DotCom Secrets, Soap Opera Sequence
- **Sabri Suby** - Sell Like Crazy, Direct Response
- **Gary Halbert** - Boron Letters, Copywriting
- **Claude Hopkins** - Scientific Advertising
- **Robert Cialdini** - Influence, 6 Principles
- **Seth Godin** - Permission Marketing
- **Alex Hormozi** - $100M Offers
- **Molly Pittman** - Facebook Ads
- **Depesh Mandalia** - 7-Figure Meta Ads
- **Perry Marshall** - Google Ads, 80/20
- **And 4 more...**

### Frameworks
- PAS (Problem-Agitate-Solution)
- AIDA (Attention-Interest-Desire-Action)
- 4 P's (Promise-Picture-Proof-Push)
- Soap Opera Sequence
- Funnel Stages (TOFU/MOFU/BOFU)

---

## 💰 COST MODEL

### User-Pays Model (BYOAK)
Users bring their own API keys:
- **Nano Banana** - User pays Google
- **Omnisend** - User pays Omnisend
- **Shopify** - User pays Shopify

**Blaze Ignite pays:** $0 for usage

---

## 🛡️ SAFETY FEATURES

- ✅ **DRAFT mode** - All campaigns created as drafts
- ✅ **User approval** - Review before publishing
- ✅ **Backups** - Original copy backed up before changes
- ✅ **Test connections** - Validate APIs before use

---

## 📱 SUPPORTED PLATFORMS

### E-commerce
- ✅ Shopify
- ✅ WooCommerce
- ✅ BigCommerce (partial)
- ✅ Generic (meta tags)

### Ad Platforms
- ✅ Facebook/Instagram Ads
- ✅ Google Ads (Search, PMax, Display)
- ✅ Email (Omnisend)

---

## 🎯 ROADMAP

### Phase 1 ✅ COMPLETE
- [x] URL scraper
- [x] AI generators
- [x] Basic UI
- [x] Training data (14+ experts)

### Phase 2 ✅ COMPLETE
- [x] Omnisend integration
- [x] Shopify integration
- [x] Nano Banana integration
- [x] API server

### Phase 3 🔄 IN PROGRESS
- [ ] Advanced prompt engineering
- [ ] A/B testing analytics
- [ ] More image styles
- [ ] Video ad scripts

### Phase 4 📋 PLANNED
- [ ] User accounts
- [ ] Campaign history
- [ ] Performance tracking
- [ ] Team collaboration

---

## 🔥 BUILT FOR BLAZE IGNITE

**Purpose:** Generate complete marketing campaigns in minutes, not hours

**Goal:** 1 person = 100 people output through AI automation

**Status:** Core functionality complete, ready for internal testing

---

**Last Updated:** 2026-02-05  
**Version:** 1.0.0  
**Status:** Production Ready (Phase 1-2)
