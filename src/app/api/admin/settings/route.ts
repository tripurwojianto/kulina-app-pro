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
          logoUrl: '',
          storeAddress: '',
          googleMapsUrl: '',
          businessHours: '',
          instagramUrl: '',
          tiktokUrl: '',
          facebookUrl: '',
          youtubeUrl: '',
          bankName: '',
          accountNumber: '',
          accountHolderName: '',
          qrisImageUrl: '',
          enableCod: false,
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
      logoUrl: admin.logoUrl,
      storeAddress: admin.storeAddress,
      googleMapsUrl: admin.googleMapsUrl,
      businessHours: admin.businessHours,
      instagramUrl: admin.instagramUrl,
      tiktokUrl: admin.tiktokUrl,
      facebookUrl: admin.facebookUrl,
      youtubeUrl: admin.youtubeUrl,
      bankName: admin.bankName,
      accountNumber: admin.accountNumber,
      accountHolderName: admin.accountHolderName,
      qrisImageUrl: admin.qrisImageUrl,
      enableCod: admin.enableCod || false,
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
    const {
      email,
      storeName,
      faviconUrl,
      whatsappNumber,
      tagline,
      primaryColor,
      fontColor,
      backgroundColor,
      accentColor,
      logoUrl,
      storeAddress,
      googleMapsUrl,
      businessHours,
      instagramUrl,
      tiktokUrl,
      facebookUrl,
      youtubeUrl,
      bankName,
      accountNumber,
      accountHolderName,
      qrisImageUrl,
      enableCod
    } = body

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
        accentColor: accentColor !== undefined ? accentColor : admin.accentColor,
        logoUrl: logoUrl !== undefined ? logoUrl : admin.logoUrl,
        storeAddress: storeAddress !== undefined ? storeAddress : admin.storeAddress,
        googleMapsUrl: googleMapsUrl !== undefined ? googleMapsUrl : admin.googleMapsUrl,
        businessHours: businessHours !== undefined ? businessHours : admin.businessHours,
        instagramUrl: instagramUrl !== undefined ? instagramUrl : admin.instagramUrl,
        tiktokUrl: tiktokUrl !== undefined ? tiktokUrl : admin.tiktokUrl,
        facebookUrl: facebookUrl !== undefined ? facebookUrl : admin.facebookUrl,
        youtubeUrl: youtubeUrl !== undefined ? youtubeUrl : admin.youtubeUrl,
        bankName: bankName !== undefined ? bankName : admin.bankName,
        accountNumber: accountNumber !== undefined ? accountNumber : admin.accountNumber,
        accountHolderName: accountHolderName !== undefined ? accountHolderName : admin.accountHolderName,
        qrisImageUrl: qrisImageUrl !== undefined ? qrisImageUrl : admin.qrisImageUrl,
        enableCod: enableCod !== undefined ? enableCod : admin.enableCod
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
      logoUrl: updatedAdmin.logoUrl,
      storeAddress: updatedAdmin.storeAddress,
      googleMapsUrl: updatedAdmin.googleMapsUrl,
      businessHours: updatedAdmin.businessHours,
      instagramUrl: updatedAdmin.instagramUrl,
      tiktokUrl: updatedAdmin.tiktokUrl,
      facebookUrl: updatedAdmin.facebookUrl,
      youtubeUrl: updatedAdmin.youtubeUrl,
      bankName: updatedAdmin.bankName,
      accountNumber: updatedAdmin.accountNumber,
      accountHolderName: updatedAdmin.accountHolderName,
      qrisImageUrl: updatedAdmin.qrisImageUrl,
      enableCod: updatedAdmin.enableCod || false,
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
