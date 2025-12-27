import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams

    // Get parameters from ClickDealer postback
    const leadId = searchParams.get('lead_id')
    const clickId = searchParams.get('click_id')
    const subId = searchParams.get('sub_id')
    const offerId = searchParams.get('offer_id')
    const payout = searchParams.get('payout')
    const status = searchParams.get('status') || 'pending'
    const country = searchParams.get('country')
    const ip = searchParams.get('ip')
    const eventName = searchParams.get('event_name')

    // Validate required parameters
    if (!leadId) {
      return NextResponse.json(
        { success: false, error: 'lead_id is required' },
        { status: 400 }
      )
    }

    // Check if lead already exists
    const existingLead = await db.lead.findUnique({
      where: { leadId }
    })

    if (existingLead) {
      // Update existing lead
      const updatedLead = await db.lead.update({
        where: { leadId },
        data: {
          status: status,
          payout: payout ? parseFloat(payout) : existingLead.payout,
          updatedAt: new Date()
        }
      })

      return NextResponse.json({
        success: true,
        message: 'Lead updated successfully',
        data: updatedLead
      })
    }

    // Find the click record
    let clickRecord = null
    if (clickId) {
      clickRecord = await db.click.findUnique({
        where: { clickId }
      })
    }

    // Create new lead record
    const lead = await db.lead.create({
      data: {
        leadId,
        clickId: clickRecord?.id || 'unknown',
        subId: subId || clickRecord?.subId || null,
        offerId: offerId || clickRecord?.offerId || null,
        payout: payout ? parseFloat(payout) : null,
        status: status,
        country: country || clickRecord?.country || null,
        ip: ip || clickRecord?.ip || null,
        eventName: eventName || null
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Postback received successfully',
      data: lead
    })

  } catch (error) {
    console.error('Postback error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
