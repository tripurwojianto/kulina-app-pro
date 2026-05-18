import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { Prisma } from '@prisma/client'

// GET admin settings
export async function GET() {
  try {
    let admin = await (db as any).admin.findFirst()
    
    // Create default admin if not exists
    if (!admin) {
      const hashedPassword = await bcrypt.hash('Admin123', 10)
      admin = await (db as any).admin.create({
        data: {
          email: 'admin@foodorder.com',
          password: hashedPassword,
          storeName: 'FoodOrder',
          faviconUrl: '',
          whatsappNumber: '6288973266752',
          tagline: 'Delicious Food, Delivered Fast',
          primaryColor: '#16a34a',
          fontColor: '#1f2937',
          backgroundColor: '#ffffff',
          accentColor: '#22c55e',
          plan: 'rintisan'
        }
      })
    }

    // Return settings without password
    const settings = admin ? {
      email: admin.email,
      storeName: admin.storeName,
      faviconUrl: admin.faviconUrl,
      whatsappNumber: admin.whatsappNumber,
      tagline: admin.tagline,
      primaryColor: admin.primaryColor,
      fontColor: admin.fontColor,
      backgroundColor: admin.backgroundColor,
      accentColor: admin.accentColor,
      plan: admin.plan || 'rintisan'
    } : null
    
    return NextResponse.json(settings)
  } catch (error) {
    console.error('Error fetching admin settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

// POST update admin settings
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, storeName, faviconUrl, whatsappNumber, tagline, primaryColor, fontColor, backgroundColor, accentColor } = body

    const admin = await (db as any).admin.findFirst()
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin not found' },
        { status: 404 }
      )
    }

    const updatedAdmin = await (db as any).admin.update({
      where: { id: admin.id },
      data: {
        email: email || admin.email,
        storeName: storeName !== undefined ? storeName : admin.storeName,
        faviconUrl: faviconUrl !== undefined ? faviconUrl : admin.faviconUrl,
        whatsappNumber: whatsappNumber !== undefined ? whatsappNumber : admin.whatsappNumber,
        tagline: tagline !== undefined ? tagline : admin.tagline,
        primaryColor: primaryColor !== undefined ? primaryColor : admin.primaryColor,
        fontColor: fontColor !== undefined ? fontColor : admin.fontColor,
        backgroundColor: backgroundColor !== undefined ? backgroundColor : admin.backgroundColor,
        accentColor: accentColor !== undefined ? accentColor : admin.accentColor
      }
    })

    // Return updated settings without password
    const settings = updatedAdmin ? {
      email: updatedAdmin.email,
      storeName: updatedAdmin.storeName,
      faviconUrl: updatedAdmin.faviconUrl,
      whatsappNumber: updatedAdmin.whatsappNumber,
      tagline: updatedAdmin.tagline,
      primaryColor: updatedAdmin.primaryColor,
      fontColor: updatedAdmin.fontColor,
      backgroundColor: updatedAdmin.backgroundColor,
      accentColor: updatedAdmin.accentColor,
      plan: updatedAdmin.plan || 'rintisan'
    } : null
    
    return NextResponse.json({
      success: true,
      ...settings
    })
  } catch (error) {
    console.error('Error updating admin settings:', error)
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
