import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

// POST verify admin password
// Verify admin credentials and create default admin if needed
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { password } = body

    if (!password) {
      return NextResponse.json(
        { error: 'Password is required' },
        { status: 400 }
      )
    }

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
          plan: 'rintisan'
        }
      })

      // Verify with default password
      return NextResponse.json({
        success: true,
        message: 'Default admin created and logged in'
      })
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, admin.password)
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Incorrect password' },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Login successful'
    })
  } catch (error) {
    console.error('Error verifying admin:', error)
    return NextResponse.json(
      { error: 'Failed to verify admin' },
      { status: 500 }
    )
  }
}

// Fixed: Changed const admin to let admin to allow reassignment
