import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all products
export async function GET() {
  try {
    const products = await db.product.findMany({
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(products)
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

// POST create new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, price, image, category, available = true } = body

    if (!name || !price || !image || !category) {
      return NextResponse.json(
        { error: 'Name, price, image, and category are required' },
        { status: 400 }
      )
    }

    // Get current admin and their plan
    const admin = await (db as any).admin.findFirst()

    if (!admin) {
      return NextResponse.json(
        { error: 'Admin not found' },
        { status: 404 }
      )
    }

    // Define plan limits
    const planLimits: Record<string, number | null> = {
      rintisan: 20,
      mandiri: 50,
      profesional: null // unlimited
    }

    // Get the limit for the current plan
    const plan = admin.plan || 'rintisan'
    const limit = planLimits[plan]

    // If the plan has a limit, check if it's reached
    if (limit !== null) {
      const currentProductCount = await db.product.count()

      if (currentProductCount >= limit) {
        return NextResponse.json(
          {
            error: `Product limit reached`,
            message: `Your ${plan.charAt(0).toUpperCase() + plan.slice(1)} plan allows a maximum of ${limit} products. Current products: ${currentProductCount}. Please upgrade to a higher plan to add more products.`,
            plan: plan,
            currentProducts: currentProductCount,
            maxProducts: limit
          },
          { status: 403 }
        )
      }
    }

    const product = await db.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        image,
        category,
        available
      }
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
