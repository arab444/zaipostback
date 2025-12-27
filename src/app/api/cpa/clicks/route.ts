import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Build where clause for date filtering
    const where: any = {}

    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) {
        where.createdAt.gte = new Date(startDate)
      }
      if (endDate) {
        // Add one day to include the end date fully
        const endDateTime = new Date(endDate)
        endDateTime.setHours(23, 59, 59, 999)
        where.createdAt.lte = endDateTime
      }
    }

    // Fetch clicks with date filtering
    const clicks = await db.click.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      },
      take: 1000 // Limit to 1000 records for performance
    })

    return NextResponse.json(clicks)

  } catch (error) {
    console.error('Error fetching clicks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch clicks' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clickId, subId, offerId, country, ip, userAgent } = body

    // Validate required parameters
    if (!clickId) {
      return NextResponse.json(
        { success: false, error: 'clickId is required' },
        { status: 400 }
      )
    }

    // Check if click already exists
    const existingClick = await db.click.findUnique({
      where: { clickId }
    })

    if (existingClick) {
      return NextResponse.json({
        success: true,
        message: 'Click already exists',
        data: existingClick
      })
    }

    // Create new click record
    const click = await db.click.create({
      data: {
        clickId,
        subId: subId || null,
        offerId: offerId || null,
        country: country || null,
        ip: ip || null,
        userAgent: userAgent || null
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Click tracked successfully',
      data: click
    })

  } catch (error) {
    console.error('Error tracking click:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
