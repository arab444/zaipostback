# Quick Start Guide - CPA ClickDealer Tracker 🚀

Panduan cepat untuk mulai menggunakan CPA ClickDealer Tracker.

## 🚀 Langkah 1: Setup Development (Local)

### Jalankan Development Server:
```bash
# Development server sudah berjalan di port 3000
# Open browser: http://localhost:3000
```

### Test API Endpoints:

**1. Track a Click:**
```bash
curl -X POST http://localhost:3000/api/cpa/clicks \
  -H "Content-Type: application/json" \
  -d '{
    "clickId": "test_click_' + $(date +%s) + '",
    "subId": "campaign_a",
    "offerId": "offer_123",
    "country": "ID",
    "ip": "192.168.1.1"
  }'
```

**2. Check Stats:**
```bash
curl http://localhost:3000/api/cpa/stats
```

**3. Check Clicks:**
```bash
curl http://localhost:3000/api/cpa/clicks
```

**4. Check Sub ID Reports:**
```bash
curl http://localhost:3000/api/cpa/reports/subid
```

## 🌐 Langkah 2: Deploy ke Production (Vercel - GRATIS)

### Option A: Via Vercel Dashboard (Mudah)

1. **Push ke GitHub:**
   ```bash
   git init
   git add .
   git commit -m "CPA Tracker: Initial commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPO_NAME.git
   git push -u origin main
   ```

2. **Deploy ke Vercel:**
   - Buka https://vercel.com
   - Sign in dengan GitHub
   - Klik "Add New Project"
   - Import repository Anda
   - Set environment variable:
     - Key: `DATABASE_URL`
     - Value: Gunakan Vercel Postgres (recommended) atau connection string database lain
   - Klik "Deploy"

3. **Setup Postback URL di ClickDealer:**
   ```
   https://your-vercel-app.vercel.app/api/cpa/postback?lead_id={lead_id}&click_id={click_id}&sub_id={sub_id}&offer_id={offer_id}&payout={payout}&status={status}
   ```

### Option B: Via Vercel CLI (Advanced)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variable
vercel env add DATABASE_URL

# Deploy production
vercel --prod
```

## 📊 Langkah 3: Menggunakan Dashboard

### 1. Open Dashboard
Buka: `http://localhost:3000` (development) atau `https://your-domain.com` (production)

### 2. Track Clicks dari Traffic Sources

**Contoh: Dari Landing Page JavaScript:**
```javascript
// Generate random click ID
const clickId = 'click_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

// Send click to API
fetch('/api/cpa/clicks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    clickId: clickId,
    subId: 'campaign_a', // Ganti dengan Sub ID Anda
    offerId: 'offer_123', // Ganti dengan Offer ID
    country: 'ID',
    ip: '192.168.1.1',
    userAgent: navigator.userAgent
  })
})
.then(res => res.json())
.then(data => console.log('Click tracked:', data));

// Redirect ke offer URL dengan clickId di parameter
window.location.href = `https://offer-url.com?sub_id=campaign_a&click_id=${clickId}`;
```

**Contoh: Dari Tracking Link:**
```javascript
// Redirect script
const urlParams = new URLSearchParams(window.location.search);
const subId = urlParams.get('sub_id') || 'default';
const offerId = urlParams.get('offer_id') || 'default';

// Track click
fetch('/api/cpa/clicks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    clickId: 'click_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    subId: subId,
    offerId: offerId,
    country: 'ID'
  })
});

// Redirect ke offer
window.location.href = 'https://offer-url.com';
```

### 3. Monitor Performance

**Dashboard Sections:**
- **Statistics Cards**: Overview performa (clicks, leads, revenue, CR)
- **Clicks Tab**: Lihat semua clicks yang tercatat
- **Leads Tab**: Lihat semua leads dari ClickDealer
- **Sub ID Reports**: Laporan performa per Sub ID

**Filter Tanggal:**
1. Klik icon 📅 di bagian atas
2. Pilih "Tanggal Mulai"
3. Pilih "Tanggal Akhir"
4. Data akan otomatis difilter
5. Klik "Reset Filter" untuk lihat semua data

**Export Data:**
1. Buka tab yang ingin di-export (Clicks/Leads/Reports)
2. Klik tombol "Export CSV"
3. File akan di-download otomatis

## 🎯 Langkah 4: Setup di ClickDealer

### 1. Global Postback (Recommended untuk semua offers)

**Setup:**
1. Login ke ClickDealer panel
2. Buka Settings → Postbacks
3. Add new postback
4. Masukkan URL:
   ```
   https://yourdomain.com/api/cpa/postback?lead_id={lead_id}&click_id={click_id}&sub_id={sub_id}&offer_id={offer_id}&payout={payout}&status={status}&country={country}&ip={ip}
   ```

### 2. Per-Offer Postback (Jika diperlukan)

**Setup:**
1. Login ke ClickDealer panel
2. Buka Offer Details
3. Scroll ke "Postback URL"
4. Masukkan URL di atas

### 3. Test Postback

**Test Manual:**
```bash
curl "https://yourdomain.com/api/cpa/postback?lead_id=test_lead_001&click_id=test_click_001&sub_id=campaign_a&offer_id=offer_123&payout=5.00&status=approved&country=ID"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Postback received successfully",
  "data": {
    "id": "...",
    "leadId": "test_lead_001",
    "status": "approved",
    ...
  }
}
```

## 📈 Langkah 5: Analisis dan Optimasi

### 1. Review Sub ID Reports

**Cara:**
1. Buka dashboard
2. Klik tab "Sub ID Reports"
3. Lihat performa per Sub ID:
   - Clicks: Berapa klik per campaign
   - Leads: Berapa lead per campaign
   - Conversion Rate: Persentase konversi
   - Revenue: Total revenue per campaign

**Tips:**
- Fokus pada campaign dengan conversion rate tinggi
- Scale campaign yang menghasilkan revenue tinggi
- Stop campaign dengan conversion rate rendah
- Test new campaigns dan track dengan Sub ID unik

### 2. Gunakan Date Filters

**Cara:**
1. Gunakan date picker di dashboard
2. Filter untuk melihat performa:
   - Hari ini
   - Minggu ini
   - Bulan ini
   - Custom range

**Tips:**
- Bandingkan performa antar periode
- Identifikasi tren dan pola
- Plan campaign berdasarkan data historis

### 3. Export dan Analisis

**Cara:**
1. Export data ke CSV
2. Buka di Excel/Google Sheets
3. Buat chart dan pivot tables
4. Analisis mendalam

**Tips:**
- Export secara regular (harian/mingguan)
- Simpan backup data
- Gunakan untuk forecasting

## 🔧 Common Issues & Solutions

### Issue: API returns 404
**Solution:**
```bash
# Restart dev server
# Stop server (Ctrl+C)
# Start again:
bun run dev
```

### Issue: Database error
**Solution:**
```bash
# Push schema ke database
bun run db:push
```

### Issue: Postback tidak masuk
**Solution:**
1. Cek URL postback di ClickDealer
2. Cek server production online
3. Test postback manually via curl
4. Cek logs

### Issue: Dashboard tidak update
**Solution:**
1. Refresh browser (Ctrl+R / Cmd+R)
2. Clear browser cache
3. Check browser console for errors
4. Cek API status

## 📞 Dukungan & Resources

### Documentation:
- Full documentation: `CPA_TRACKER_README.md`
- Project summary: `PROJECT_SUMMARY.md`

### External Resources:
- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs
- Tailwind CSS: https://tailwindcss.com/docs

### Getting Help:
1. Cek documentation files
2. Check console logs
3. Review API responses
4. Test with curl for debugging

## ✅ Checklist

Sebelum memulai:

- [ ] Setup development environment
- [ ] Test API endpoints locally
- [ ] Push code ke GitHub
- [ ] Deploy ke Vercel/Railway/Render
- [ ] Setup postback URL di ClickDealer
- [ ] Test postback manual
- [ ] Track first click
- [ ] Monitor dashboard
- [ ] Setup regular backups
- [ ] Start campaigns!

---

Selamat mulai tracking! 🎉

Buka dashboard sekarang: **http://localhost:3000**
