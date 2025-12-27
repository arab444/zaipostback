import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Build where clause for date filtering
    const clickWhere: any = {}
    const leadWhere: any = {}

    if (startDate || endDate) {
      const dateFilter: any = {}
      if (startDate) {
        dateFilter.gte = new Date(startDate)
      }
      if (endDate) {
        // Add one day to include the end date fully
        const endDateTime = new Date(endDate)
        endDateTime.setHours(23, 59, 59, 999)
        dateFilter.lte = endDateTime
      }

      clickWhere.createdAt = dateFilter
      leadWhere.createdAt = dateFilter
    }

    // Fetch all clicks grouped by subId
    const clicks = await db.click.groupBy({
      by: ['subId'],
      where: clickWhere,
      _count: {
        id: true
      }
    })

    // Fetch all leads grouped by subId
    const leads = await db.lead.groupBy({
      by: ['subId'],
      where: {
        ...leadWhere,
        status: 'approved',
        payout: {
          not: null
        }
      },
      _count: {
        id: true
      },
      _sum: {
        payout: true
      }
    })

    // Also get total leads count per subId regardless of status
    const totalLeadsBySubId = await db.lead.groupBy({
      by: ['subId'],
      where: leadWhere,
      _count: {
        id: true
      }
    })

    // Create a map for quick lookup
    const clicksMap = new Map(clicks.map(c => [c.subId || 'none', c._count.id]))
    const leadsMap = new Map(leads.map(l => [l.subId || 'none', { count: l._count.id, revenue: l._sum.payout || 0 }]))
    const totalLeadsMap = new Map(totalLeadsBySubId.map(l => [l.subId || 'none', l._count.id]))

    // Get all unique subIds
    const allSubIds = new Set([
      ...clicks.map(c => c.subId || 'none'),
      ...leads.map(l => l.subId || 'none')
    ])

    // Build the report
    const reports = Array.from(allSubIds).map(subId => {
      const clickCount = clicksMap.get(subId) || 0
      const leadCount = totalLeadsMap.get(subId) || 0
      const revenue = leadsMap.get(subId)?.revenue || 0
      const conversionRate = clickCount > 0 ? (leadCount / clickCount) * 100 : 0

      return {
        subId: subId === 'none' ? null : subId,
        clicks: clickCount,
        leads: leadCount,
        revenue: revenue,
        conversionRate: conversionRate
      }
    })

    // Sort by revenue descending
    reports.sort((a, b) => b.revenue - a.revenue)

    return NextResponse.json(reports)

  } catch (error) {
    console.error('Error fetching subid reports:', error)
    return NextResponse.json(
      { error: 'Failed to fetch subid reports' },
      { status: 500 }
    )
  }
}
