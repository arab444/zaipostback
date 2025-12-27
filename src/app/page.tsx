'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format } from 'date-fns'
import { Calendar as CalendarIcon, TrendingUp, Users, DollarSign, Activity, Download, Copy, CheckCircle, Clock, XCircle } from 'lucide-react'
import { toast } from 'sonner'

interface Stats {
  totalClicks: number
  totalLeads: number
  approvedLeads: number
  pendingLeads: number
  rejectedLeads: number
  totalRevenue: number
  conversionRate: number
}

interface Click {
  id: string
  clickId: string
  subId: string | null
  offerId: string | null
  country: string | null
  ip: string | null
  createdAt: string
}

interface Lead {
  id: string
  leadId: string
  clickId: string
  subId: string | null
  offerId: string | null
  payout: number | null
  status: string
  country: string | null
  ip: string | null
  eventName: string | null
  createdAt: string
}

interface SubIdReport {
  subId: string | null
  clicks: number
  leads: number
  revenue: number
  conversionRate: number
}

export default function CPATrackerDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalClicks: 0,
    totalLeads: 0,
    approvedLeads: 0,
    pendingLeads: 0,
    rejectedLeads: 0,
    totalRevenue: 0,
    conversionRate: 0
  })
  const [clicks, setClicks] = useState<Click[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [subIdReports, setSubIdReports] = useState<SubIdReport[]>([])
  const [loading, setLoading] = useState(true)

  // Date range for reports
  const [startDate, setStartDate] = useState<Date | undefined>(undefined)
  const [endDate, setEndDate] = useState<Date | undefined>(undefined)

  // Tab state
  const [activeTab, setActiveTab] = useState('dashboard')

  const fetchData = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (startDate) params.append('startDate', startDate.toISOString())
      if (endDate) params.append('endDate', endDate.toISOString())

      const [statsRes, clicksRes, leadsRes, reportsRes] = await Promise.all([
        fetch(`/api/cpa/stats?${params}`),
        fetch(`/api/cpa/clicks?${params}`),
        fetch(`/api/cpa/leads?${params}`),
        fetch(`/api/cpa/reports/subid?${params}`)
      ])

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }

      if (clicksRes.ok) {
        const clicksData = await clicksRes.json()
        setClicks(clicksData)
      }

      if (leadsRes.ok) {
        const leadsData = await leadsRes.json()
        setLeads(leadsData)
      }

      if (reportsRes.ok) {
        const reportsData = await reportsRes.json()
        setSubIdReports(reportsData)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Gagal memuat data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [startDate, endDate])

  const handleRefresh = () => {
    fetchData()
    toast.success('Data berhasil diperbarui')
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Berhasil disalin ke clipboard')
  }

  const getPostbackUrl = () => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
    return `${baseUrl}/api/cpa/postback?lead_id={lead_id}&click_id={click_id}&sub_id={sub_id}&offer_id={offer_id}&payout={payout}&status={status}&country={country}&ip={ip}&event_name={event_name}`
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <Badge className="bg-emerald-500 hover:bg-emerald-600"><CheckCircle className="w-3 h-3 mr-1" /> Approved</Badge>
      case 'pending':
        return <Badge className="bg-amber-500 hover:bg-amber-600"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>
      case 'rejected':
        return <Badge className="bg-red-500 hover:bg-red-600"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      toast.error('Tidak ada data untuk diekspor')
      return
    }

    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = row[header]
        return typeof value === 'string' && value.includes(',') ? `"${value}"` : value
      }).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
    toast.success(`Data berhasil diekspor sebagai ${filename}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <header className="border-b bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                CPA ClickDealer Tracker
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Pantau performa campaign Anda secara real-time
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleRefresh} variant="outline" size="sm">
                <Activity className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 pb-20">
        {/* Date Filter */}
        <Card className="mb-6 shadow-lg border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-violet-600" />
              Filter Tanggal
            </CardTitle>
            <CardDescription>
              Pilih rentang tanggal untuk melihat laporan spesifik
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <Label htmlFor="startDate">Tanggal Mulai</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="startDate"
                      variant="outline"
                      className="w-full justify-start text-left font-normal mt-2"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, 'PPP') : <span>Pilih tanggal</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="flex-1 min-w-[200px]">
                <Label htmlFor="endDate">Tanggal Akhir</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="endDate"
                      variant="outline"
                      className="w-full justify-start text-left font-normal mt-2"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, 'PPP') : <span>Pilih tanggal</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <Button
                onClick={() => {
                  setStartDate(undefined)
                  setEndDate(undefined)
                }}
                variant="ghost"
                className="mt-2"
              >
                Reset Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card className="shadow-lg border-2 hover:border-violet-500 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Clicks</CardTitle>
              <Users className="h-5 w-5 text-violet-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalClicks}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Semua klik tercatat</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 hover:border-emerald-500 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Leads</CardTitle>
              <TrendingUp className="h-5 w-5 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalLeads}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {stats.approvedLeads} approved / {stats.pendingLeads} pending / {stats.rejectedLeads} rejected
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 hover:border-amber-500 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Revenue</CardTitle>
              <DollarSign className="h-5 w-5 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${stats.totalRevenue.toFixed(2)}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Payout approved leads</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 hover:border-rose-500 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Conversion Rate</CardTitle>
              <Activity className="h-5 w-5 text-rose-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.conversionRate.toFixed(2)}%</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Rasio konversi</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 lg:w-[600px]">
            <TabsTrigger value="clicks">Clicks</TabsTrigger>
            <TabsTrigger value="leads">Leads</TabsTrigger>
            <TabsTrigger value="reports">Sub ID Reports</TabsTrigger>
          </TabsList>

          {/* Clicks Tab */}
          <TabsContent value="clicks">
            <Card className="shadow-lg border-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Click Tracking</CardTitle>
                    <CardDescription>Daftar semua klik yang tercatat</CardDescription>
                  </div>
                  <Button
                    onClick={() => exportToCSV(clicks, 'clicks.csv')}
                    variant="outline"
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border max-h-[600px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Click ID</TableHead>
                        <TableHead>Sub ID</TableHead>
                        <TableHead>Offer ID</TableHead>
                        <TableHead>Country</TableHead>
                        <TableHead>IP</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            Memuat data...
                          </TableCell>
                        </TableRow>
                      ) : clicks.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                            Tidak ada data clicks
                          </TableCell>
                        </TableRow>
                      ) : (
                        clicks.map((click) => (
                          <TableRow key={click.id}>
                            <TableCell className="font-mono text-xs">
                              <div className="flex items-center gap-2">
                                {click.clickId}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={() => copyToClipboard(click.clickId)}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            </TableCell>
                            <TableCell>{click.subId || '-'}</TableCell>
                            <TableCell>{click.offerId || '-'}</TableCell>
                            <TableCell>{click.country || '-'}</TableCell>
                            <TableCell className="font-mono text-xs">{click.ip || '-'}</TableCell>
                            <TableCell className="text-sm">
                              {new Date(click.createdAt).toLocaleString('id-ID')}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leads Tab */}
          <TabsContent value="leads">
            <Card className="shadow-lg border-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Lead Tracking</CardTitle>
                    <CardDescription>Daftar semua lead/konversi dari ClickDealer</CardDescription>
                  </div>
                  <Button
                    onClick={() => exportToCSV(leads, 'leads.csv')}
                    variant="outline"
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border max-h-[600px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Lead ID</TableHead>
                        <TableHead>Click ID</TableHead>
                        <TableHead>Sub ID</TableHead>
                        <TableHead>Offer ID</TableHead>
                        <TableHead>Payout</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Country</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8">
                            Memuat data...
                          </TableCell>
                        </TableRow>
                      ) : leads.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                            Tidak ada data leads
                          </TableCell>
                        </TableRow>
                      ) : (
                        leads.map((lead) => (
                          <TableRow key={lead.id}>
                            <TableCell className="font-mono text-xs">
                              <div className="flex items-center gap-2">
                                {lead.leadId}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={() => copyToClipboard(lead.leadId)}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs">{lead.clickId}</TableCell>
                            <TableCell>{lead.subId || '-'}</TableCell>
                            <TableCell>{lead.offerId || '-'}</TableCell>
                            <TableCell className="font-semibold">
                              {lead.payout ? `$${lead.payout.toFixed(2)}` : '-'}
                            </TableCell>
                            <TableCell>{getStatusBadge(lead.status)}</TableCell>
                            <TableCell>{lead.country || '-'}</TableCell>
                            <TableCell className="text-sm">
                              {new Date(lead.createdAt).toLocaleString('id-ID')}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sub ID Reports Tab */}
          <TabsContent value="reports">
            <Card className="shadow-lg border-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Sub ID Report</CardTitle>
                    <CardDescription>Laporan performa berdasarkan Sub ID</CardDescription>
                  </div>
                  <Button
                    onClick={() => exportToCSV(subIdReports, 'subid-reports.csv')}
                    variant="outline"
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border max-h-[600px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Sub ID</TableHead>
                        <TableHead>Clicks</TableHead>
                        <TableHead>Leads</TableHead>
                        <TableHead>Conversion Rate</TableHead>
                        <TableHead>Revenue</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            Memuat data...
                          </TableCell>
                        </TableRow>
                      ) : subIdReports.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                            Tidak ada data sub ID
                          </TableCell>
                        </TableRow>
                      ) : (
                        subIdReports.map((report) => (
                          <TableRow key={report.subId || 'none'}>
                            <TableCell className="font-semibold">
                              {report.subId || 'Tanpa Sub ID'}
                            </TableCell>
                            <TableCell>{report.clicks}</TableCell>
                            <TableCell>{report.leads}</TableCell>
                            <TableCell>
                              <Badge variant={report.conversionRate > 5 ? 'default' : 'secondary'}>
                                {report.conversionRate.toFixed(2)}%
                              </Badge>
                            </TableCell>
                            <TableCell className="font-semibold text-emerald-600">
                              ${report.revenue.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Postback URL Section */}
        <Card className="mt-6 shadow-lg border-2 border-violet-200 dark:border-violet-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-violet-600">
              <Copy className="w-5 h-5" />
              URL Postback ClickDealer
            </CardTitle>
            <CardDescription>
              Gunakan URL ini di panel ClickDealer untuk mengirim postback ke sistem Anda
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={getPostbackUrl()}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button onClick={() => copyToClipboard(getPostbackUrl())}>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                <p className="font-semibold mb-2">Parameter yang didukung:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">{'{lead_id}'}</code> - ID unik lead dari ClickDealer</li>
                  <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">{'{click_id}'}</code> - ID klik yang menghasilkan lead</li>
                  <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">{'{sub_id}'}</code> - Sub ID Anda (untuk tracking)</li>
                  <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">{'{offer_id}'}</code> - ID offer</li>
                  <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">{'{payout}'}</code> - Nilai payout</li>
                  <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">{'{status}'}</code> - Status lead (approved/pending/rejected)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl mt-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-slate-600 dark:text-slate-400">
            <p className="mb-2">© 2024 CPA ClickDealer Tracker. Semua hak dilindungi.</p>
            <p className="text-xs">Dibuat dengan Next.js 15 + Tailwind CSS + shadcn/ui</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
