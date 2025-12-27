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

    // Fetch total clicks
    const totalClicks = await db.click.count({
      where: clickWhere
    })

    // Fetch lead statistics
    const totalLeads = await db.lead.count({
      where: leadWhere
    })

    const approvedLeads = await db.lead.count({
      where: {
        ...leadWhere,
        status: 'approved'
      }
    })

    const pendingLeads = await db.lead.count({
      where: {
        ...leadWhere,
        status: 'pending'
      }
    })

    const rejectedLeads = await db.lead.count({
      where: {
        ...leadWhere,
        status: 'rejected'
      }
    })

    // Calculate total revenue from approved leads
    const revenueResult = await db.lead.aggregate({
      where: {
        ...leadWhere,
        status: 'approved',
        payout: {
          not: null
        }
      },
      _sum: {
        payout: true
      }
    })

    const totalRevenue = revenueResult._sum.payout || 0

    // Calculate conversion rate
    const conversionRate = totalClicks > 0 ? (totalLeads / totalClicks) * 100 : 0

    return NextResponse.json({
      totalClicks,
      totalLeads,
      approvedLeads,
      pendingLeads,
      rejectedLeads,
      totalRevenue,
      conversionRate
    })

  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    )
  }
}
