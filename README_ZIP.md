# CPA ClickDealer Tracker - ZIP Package 📦

Versi lengkap dari CPA ClickDealer Tracker yang siap di-download dan deploy.

## 📦 Apa yang Ada di ZIP Ini?

ZIP ini berisi semua file yang Anda perlukan:
- ✅ Source code lengkap (Next.js 15 + TypeScript)
- ✅ Backend API endpoints (postback, clicks, leads, stats, reports)
- ✅ Frontend dashboard dengan UI modern
- ✅ Database schema (Prisma + SQLite)
- ✅ shadcn/ui components (semua sudah include)
- ✅ Documentation lengkap
- ✅ Demo HTML version
- ✅ Configuration files

**Ukuran: 92KB (dikompresi)**
**Total Files: 100 files**

## 🚀 Cara Install & Deploy

### Langkah 1: Extract ZIP

**Windows:**
1. Right-click pada `cpa-clickdealer-tracker.zip`
2. Pilih "Extract All"
3. Pilih folder tujuan
4. Klik "Extract"

**Mac/Linux:**
```bash
unzip cpa-clickdealer-tracker.zip
cd cpa-clickdealer-tracker
```

### Langkah 2: Install Dependencies

```bash
# Jika menggunakan Node.js
npm install

# Jika menggunakan Bun (recommended - lebih cepat)
bun install
```

### Langkah 3: Setup Database

```bash
# Push schema ke database SQLite
bun run db:push
```

### Langkah 4: Setup Environment Variables

Buat file `.env` di root project:

```env
DATABASE_URL="file:./db/custom.db"
```

### Langkah 5: Run Development Server

```bash
# Start dev server
bun run dev

# Atau dengan npm
npm run dev
```

Buka browser: **http://localhost:3000**

## 🌐 Deploy ke Production

### Option 1: Vercel (RECOMMENDED - Gratis) ⭐

**Langkah A: Upload ke GitHub**
```bash
# Init git repository
git init
git add .
git commit -m "CPA ClickDealer Tracker"
git branch -M main

# Upload ke GitHub
git remote add origin https://github.com/USERNAME/REPO-NAME.git
git push -u origin main
```

**Langkah B: Deploy ke Vercel**
1. Buka https://vercel.com
2. Sign in dengan GitHub
3. Klik "Add New Project"
4. Import repository Anda
5. Set environment variable:
   - Key: `DATABASE_URL`
   - Value: Gunakan Vercel Postgres (recommended) atau `file:./db/custom.db` untuk SQLite
6. Klik "Deploy"

**Langkah C: Setup Postback di ClickDealer**
```
https://your-vercel-app.vercel.app/api/cpa/postback?lead_id={lead_id}&click_id={click_id}&sub_id={sub_id}&offer_id={offer_id}&payout={payout}&status={status}
```

### Option 2: Railway (Mulai Gratis)

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy
railway up
```

### Option 3: Render (Gratis Tersedia)

1. Buka https://render.com
2. Create new Web Service
3. Connect GitHub repository
4. Set build command: `npm run build`
5. Set start command: `npm start`
6. Deploy!

### Option 4: VPS / Server Sendiri

```bash
# Build aplikasi
bun run build

# Start production server
bun run start
```

## 📱 Cara Menggunakan

### 1. Buka Dashboard

**Development:** http://localhost:3000
**Production:** https://your-domain.com

### 2. Track Click dari Landing Page

**Contoh JavaScript:**
```javascript
// Generate random click ID
const clickId = 'click_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

// Track click
fetch('/api/cpa/clicks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    clickId: clickId,
    subId: 'campaign_a',      // Ganti dengan Sub ID Anda
    offerId: 'offer_123',     // Ganti dengan Offer ID
    country: 'ID',
    ip: '192.168.1.1'
  })
})
.then(res => res.json())
.then(data => console.log('Click tracked:', data));

// Redirect ke offer
window.location.href = `https://offer-url.com?sub_id=campaign_a&click_id=${clickId}`;
```

### 3. Test API dengan cURL

**Track Click:**
```bash
curl -X POST http://localhost:3000/api/cpa/clicks \
  -H "Content-Type: application/json" \
  -d '{
    "clickId": "test_click_001",
    "subId": "campaign_a",
    "offerId": "offer_123",
    "country": "ID",
    "ip": "192.168.1.1"
  }'
```

**Test Postback:**
```bash
curl "http://localhost:3000/api/cpa/postback?lead_id=lead_001&click_id=click_001&sub_id=campaign_a&payout=5.00&status=approved&country=ID"
```

## 📂 Struktur File

```
cpa-clickdealer-tracker/
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Main dashboard UI
│   │   ├── layout.tsx                # Root layout
│   │   ├── globals.css               # Global styles
│   │   └── api/
│   │       └── cpa/
│   │           ├── postback/route.ts # Postback receiver
│   │           ├── clicks/route.ts  # Click tracking API
│   │           ├── leads/route.ts   # Lead tracking API
│   │           ├── stats/route.ts   # Statistics API
│   │           └── reports/
│   │               └── subid/route.ts  # Sub ID report API
│   ├── components/ui/                # shadcn/ui components
│   └── lib/
│       ├── db.ts                     # Prisma client
│       └── utils.ts                  # Utility functions
├── prisma/
│   └── schema.prisma                 # Database schema
├── index.html                        # Demo HTML version
├── CPA_TRACKER_README.md             # Full documentation
├── PROJECT_SUMMARY.md                # Project summary
├── QUICK_START.md                    # Quick start guide
├── package.json                      # Dependencies
├── tsconfig.json                     # TypeScript config
├── tailwind.config.ts                # Tailwind config
├── next.config.ts                    # Next.js config
└── postcss.config.mjs                # PostCSS config
```

## 📊 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/cpa/postback` | GET | Terima postback dari ClickDealer |
| `/api/cpa/clicks` | GET | Get semua clicks |
| `/api/cpa/clicks` | POST | Track click baru |
| `/api/cpa/leads` | GET | Get semua leads |
| `/api/cpa/stats` | GET | Get statistik umum |
| `/api/cpa/reports/subid` | GET | Get laporan per Sub ID |

## 🎨 Fitur yang Ada

### Dashboard
- ✅ Statistics cards (clicks, leads, revenue, CR)
- ✅ Clicks table dengan detail lengkap
- ✅ Leads table dengan status badges
- ✅ Sub ID reports dengan conversion rate
- ✅ Date filter untuk rentang tanggal
- ✅ Export CSV untuk semua data
- ✅ Copy-to-clipboard untuk IDs
- ✅ Responsive design (mobile-friendly)
- ✅ Dark mode support
- ✅ Loading states dan error handling

### API
- ✅ Postback receiver untuk ClickDealer
- ✅ Click tracking dengan Sub ID
- ✅ Lead tracking dengan status updates
- ✅ Date filtering untuk semua endpoints
- ✅ Sub ID grouping dan aggregation
- ✅ Performance optimization dengan indexes

### Database
- ✅ SQLite database (production-ready)
- ✅ Prisma ORM integration
- ✅ Proper indexing untuk performa
- ✅ Relations antara Click dan Lead

## 🔧 Troubleshooting

### Error: Cannot find module
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Error: Database connection failed
```bash
# Push schema ke database
bun run db:push
```

### Error: API returns 404
```bash
# Restart dev server
# Stop server (Ctrl+C)
bun run dev
```

### Postback tidak masuk?
1. Cek URL postback di ClickDealer panel
2. Pastikan server production sudah online
3. Test postback manual via curl
4. Cek logs di hosting provider

## 📚 Documentation

- **CPA_TRACKER_README.md** - Dokumentasi lengkap penggunaan
- **PROJECT_SUMMARY.md** - Ringkasan proyek dan fitur
- **QUICK_START.md** - Panduan cepat untuk memulai

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (Radix UI)
- **Database**: Prisma ORM + SQLite
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Toast Notifications**: Sonner

## 🌍 Free Hosting Options

| Platform | Next.js | Database | Free Tier | Rating |
|----------|---------|----------|-----------|--------|
| **Vercel** | ✅ Native | Postgres | ✅ Yes | ⭐⭐⭐⭐⭐ |
| **Railway** | ✅ Yes | SQLite/Postgres | ✅ Yes | ⭐⭐⭐⭐ |
| **Render** | ✅ Yes | Postgres | ✅ Yes | ⭐⭐⭐⭐ |

**Rekomendasi**: Gunakan **Vercel** untuk deployment gratis!

## 📄 URL Postback untuk ClickDealer

```
https://yourdomain.com/api/cpa/postback?lead_id={lead_id}&click_id={click_id}&sub_id={sub_id}&offer_id={offer_id}&payout={payout}&status={status}&country={country}&ip={ip}&event_name={event_name}
```

## ✅ Checklist Setup

Sebelum memulai:

- [ ] Extract ZIP file
- [ ] Install dependencies (npm/bun install)
- [ ] Setup environment variables (.env)
- [ ] Push database schema (bun run db:push)
- [ ] Run dev server (bun run dev)
- [ ] Test dashboard di http://localhost:3000
- [ ] Test API dengan cURL
- [ ] Push ke GitHub
- [ ] Deploy ke Vercel/Railway/Render
- [ ] Setup postback URL di ClickDealer
- [ ] Test postback manual
- [ ] Start tracking!

## 💡 Tips

1. **Gunakan Sub ID unik** untuk setiap campaign
2. **Export data secara regular** untuk backup
3. **Monitor conversion rate** untuk identifikasi campaign performant
4. **Gunakan date filters** untuk analisis spesifik periode
5. **Check postback logs** untuk memastikan data diterima

## 🎉 Selamat Menggunakan!

CPA ClickDealer Tracker siap digunakan! Jika ada pertanyaan, cek dokumentasi lengkap di file-file .md yang tersedia.

---

**Need Help?**
- Cek file README di dalam ZIP
- Review code comments
- Test dengan cURL untuk debugging

**Happy Tracking! 🚀**
