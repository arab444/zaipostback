# CPA ClickDealer Tracker 🚀

Sistem tracking lengkap untuk CPA ClickDealer dengan tampilan modern dan stylish. Track clicks, leads, dan generate reports berdasarkan Sub ID dengan filter tanggal.

## ✨ Fitur Utama

- 📊 **Dashboard Statistik** - Total clicks, leads, revenue, dan conversion rate real-time
- 👆 **Click Tracking** - Pantau semua klik yang tercatat
- 💰 **Lead Tracking** - Monitor leads dari ClickDealer dengan status (approved/pending/rejected)
- 📈 **Sub ID Report** - Laporan performa per Sub ID dengan filter tanggal
- 🎨 **UI Modern & Stylish** - Dibangun dengan Next.js 15, Tailwind CSS, dan shadcn/ui
- 📅 **Filter Tanggal** - Filter berdasarkan rentang tanggal
- 📤 **Export CSV** - Export data untuk analisis lebih lanjut
- 🔄 **Real-time Postback** - Terima postback dari ClickDealer

## 🚀 Cara Penggunaan

### 1. Setup Postback URL di ClickDealer

Gunakan URL postback berikut di panel ClickDealer Anda:

```
https://yourdomain.com/api/cpa/postback?lead_id={lead_id}&click_id={click_id}&sub_id={sub_id}&offer_id={offer_id}&payout={payout}&status={status}&country={country}&ip={ip}&event_name={event_name}
```

**Parameter yang didukung:**
- `{lead_id}` - ID unik lead dari ClickDealer (Required)
- `{click_id}` - ID klik yang menghasilkan lead
- `{sub_id}` - Sub ID Anda untuk tracking
- `{offer_id}` - ID offer
- `{payout}` - Nilai payout
- `{status}` - Status lead (approved/pending/rejected)
- `{country}` - Kode negara (contoh: US, ID)
- `{ip}` - IP address
- `{event_name}` - Nama event

### 2. Track Clicks

Untuk melacak klik, kirim POST request ke endpoint berikut:

**Endpoint:** `POST /api/cpa/clicks`

**Body JSON:**
```json
{
  "clickId": "unique_click_id_123",
  "subId": "your_sub_id",
  "offerId": "offer_id_123",
  "country": "ID",
  "ip": "192.168.1.1",
  "userAgent": "Mozilla/5.0..."
}
```

**Contoh dengan cURL:**
```bash
curl -X POST http://localhost:3000/api/cpa/clicks \
  -H "Content-Type: application/json" \
  -d '{
    "clickId": "click_001",
    "subId": "campaign_a",
    "offerId": "offer_123",
    "country": "ID",
    "ip": "192.168.1.1"
  }'
```

### 3. Dashboard dan Reports

Buka dashboard di browser Anda: `http://localhost:3000`

Dashboard menampilkan:
- **Statistics Cards** - Overview performa
- **Clicks Tab** - Tabel semua clicks tercatat
- **Leads Tab** - Tabel semua leads dengan status
- **Sub ID Reports** - Laporan performa per Sub ID

Gunakan filter tanggal untuk melihat data spesifik:
- Pilih "Tanggal Mulai"
- Pilih "Tanggal Akhir"
- Data akan otomatis difilter

## 📊 API Endpoints

### GET /api/cpa/stats
Get statistik umum
```
Query Parameters:
- startDate (optional): ISO date string
- endDate (optional): ISO date string

Response:
{
  "totalClicks": 1000,
  "totalLeads": 50,
  "approvedLeads": 40,
  "pendingLeads": 8,
  "rejectedLeads": 2,
  "totalRevenue": 400.00,
  "conversionRate": 5.0
}
```

### GET /api/cpa/clicks
Get semua clicks
```
Query Parameters:
- startDate (optional): ISO date string
- endDate (optional): ISO date string

Response: Array<Click>
```

### POST /api/cpa/clicks
Track click baru
```
Body:
{
  "clickId": "string (required)",
  "subId": "string (optional)",
  "offerId": "string (optional)",
  "country": "string (optional)",
  "ip": "string (optional)",
  "userAgent": "string (optional)"
}
```

### GET /api/cpa/leads
Get semua leads
```
Query Parameters:
- startDate (optional): ISO date string
- endDate (optional): ISO date string

Response: Array<Lead>
```

### GET /api/cpa/reports/subid
Get laporan per Sub ID
```
Query Parameters:
- startDate (optional): ISO date string
- endDate (optional): ISO date string

Response: Array<{
  subId: string | null,
  clicks: number,
  leads: number,
  revenue: number,
  conversionRate: number
}>
```

### GET /api/cpa/postback
Terima postback dari ClickDealer
```
Query Parameters:
- lead_id (required): string
- click_id (optional): string
- sub_id (optional): string
- offer_id (optional): string
- payout (optional): number
- status (optional): string
- country (optional): string
- ip (optional): string
- event_name (optional): string
```

## 🗄️ Database Schema

### Click Model
```prisma
model Click {
  id        String   @id @default(cuid())
  clickId   String   @unique
  subId     String?
  offerId   String?
  country   String?
  ip        String?
  userAgent String?
  createdAt DateTime @default(now())
  leads     Lead[]
}
```

### Lead Model
```prisma
model Lead {
  id          String   @id @default(cuid())
  leadId      String   @unique
  clickId     String
  click       Click    @relation(fields: [clickId], references: [id])
  subId       String?
  offerId     String?
  payout      Float?
  status      String   @default("pending")
  country     String?
  ip          String?
  eventName   String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+ atau Bun
- Database: SQLite (included)

### Installation

1. Clone repository
```bash
git clone <repository-url>
cd <project-directory>
```

2. Install dependencies
```bash
bun install
```

3. Setup database
```bash
bun run db:push
```

4. Run development server
```bash
bun run dev
```

5. Open browser
```
http://localhost:3000
```

## 🚢 Deployment Options

### 1. Vercel (Recommended) 🌟
Vercel adalah platform hosting terbaik untuk Next.js dengan dukungan database dan API.

**Steps:**
1. Push code ke GitHub
2. Buka [vercel.com](https://vercel.com)
3. Import repository dari GitHub
4. Vercel akan otomatis mendeteksi Next.js
5. Set environment variables:
   - `DATABASE_URL`: SQLite connection string
6. Deploy!

**Untuk SQLite di Vercel:**
- Gunakan Vercel Postgres atau PlanetScale untuk production
- Atau gunakan serverless database seperti Upstash

### 2. Railway 🚂
Railship mendukung Next.js dengan database SQLite/PostgreSQL.

**Steps:**
1. Buka [railway.app](https://railway.app)
2. Create new project → Deploy from GitHub repo
3. Set environment variables
4. Deploy!

### 3. Render ☁️
Render juga mendukung Next.js dengan database.

**Steps:**
1. Buka [render.com](https://render.com)
2. Create new Web Service
3. Connect GitHub repository
4. Set build command dan start command
5. Deploy!

### 4. Self-hosted (VPS) 🏠
Untuk deployment di VPS sendiri.

**Steps:**
```bash
# Build aplikasi
bun run build

# Start production server
bun run start
```

## 📱 Free Hosting Options

Untuk hosting gratis, gunakan platform-platform berikut:

| Platform | Next.js Support | Database | Free Tier |
|----------|---------------|----------|-----------|
| **Vercel** | ✅ Native | Postgres (free tier) | ✅ Yes |
| **Railway** | ✅ Yes | SQLite/Postgres | ✅ Yes ($5 credit) |
| **Render** | ✅ Yes | Postgres | ✅ Yes |
| **Netlify** | ✅ Yes | External DB | ✅ Yes |

**Rekomendasi:** Gunakan **Vercel** untuk deployment gratis karena:
- Native Next.js support
- Otomatis SSL certificate
- CDN global
- Git deployment
- Preview deployments
- Dapat menggunakan Vercel Postgres gratis

## 🔧 Environment Variables

Buat file `.env` di root project:

```env
DATABASE_URL="file:../db/custom.db"
```

## 📋 Troubleshooting

### API routes return 404
- Pastikan file route.ts ada di folder yang benar
- Restart dev server setelah menambahkan API routes baru

### Database connection error
- Pastikan `DATABASE_URL` di `.env` sudah di-set dengan benar
- Jalankan `bun run db:push` untuk membuat tabel

### Postback tidak masuk
- Cek URL postback di panel ClickDealer
- Pastikan server production sudah online
- Cek logs untuk error details

## 🎨 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (Radix UI)
- **Database**: Prisma ORM + SQLite
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Toast Notifications**: Sonner

## 📄 License

MIT License - Feel free to use this project for your CPA tracking needs!

## 🤝 Support

Jika Anda mengalami masalah atau punya pertanyaan, silakan buka issue di repository.

---

Happy Tracking! 🚀
