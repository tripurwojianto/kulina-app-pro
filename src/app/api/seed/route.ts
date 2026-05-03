import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const sampleProducts = [
  {
    name: 'Nasi Goreng Spesial',
    description: 'Fried rice with chicken, egg, vegetables, and special spices',
    price: 25000,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-15120585643669-18510be2db19?w=400&h=400&fit=crop'
  },
  {
    name: 'Mie Ayam Bakso',
    description: 'Noodles with chicken meatballs in savory broth',
    price: 22000,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=400&fit=crop'
  },
  {
    name: 'Sate Ayam',
    description: 'Grilled chicken skewers with peanut sauce',
    price: 28000,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1529563028937-aa893354dc7d?w=400&h=400&fit=crop'
  },
  {
    name: 'Gado-Gado',
    description: 'Mixed vegetable salad with peanut dressing',
    price: 20000,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop'
  },
  {
    name: 'Bakso Kuah',
    description: 'Beef meatballs in rich broth with noodles',
    price: 18000,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=400&h=400&fit=crop'
  },
  {
    name: 'Es Teh Manis',
    description: 'Sweet iced tea',
    price: 5000,
    category: 'Beverage',
    image: 'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?w=400&h=400&fit=crop'
  },
  {
    name: 'Es Jeruk',
    description: 'Fresh orange juice with ice',
    price: 12000,
    category: 'Beverage',
    image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=400&fit=crop'
  },
  {
    name: 'Kopi Susu',
    description: 'Indonesian milk coffee',
    price: 15000,
    category: 'Beverage',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=400&fit=crop'
  },
  {
    name: 'Es Campur',
    description: 'Mixed ice dessert with fruits and syrup',
    price: 18000,
    category: 'Dessert',
    image: 'https://images.unsplash.com/photo-1563729768-715616f1d722?w=400&h=400&fit=crop'
  },
  {
    name: 'Pisang Goreng',
    description: 'Fried banana fritters',
    price: 12000,
    category: 'Snack',
    image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=400&h=400&fit=crop'
  },
  {
    name: 'Tahu Goreng',
    description: 'Fried tofu with sweet soy sauce',
    price: 8000,
    category: 'Snack',
    image: 'https://images.unsplash.com/photo-1580554530778-ca36943571e0?w=400&h=400&fit=crop'
  },
  {
    name: 'Tempe Goreng',
    description: 'Fried tempeh with spices',
    price: 10000,
    category: 'Snack',
    image: 'https://images.unsplash.com/photo-1586190848861-99c8a3da9f3b?w=400&h=400&fit=crop'
  },
  {
    name: 'Martabak Manis',
    description: 'Sweet Indonesian pancake with chocolate and cheese',
    price: 25000,
    category: 'Dessert',
    image: 'https://images.unsplash.com/photo-1563729784477-23261e063f95?w=400&h=400&fit=crop'
  }
]

export async function POST() {
  try {
    // Check if database is already seeded
    const existingProducts = await db.product.findMany()
    
    if (existingProducts.length > 0) {
      return NextResponse.json(
        { message: 'Database already contains products', count: existingProducts.length },
        { status: 400 }
      )
    }

    // Seed products
    for (const product of sampleProducts) {
      await db.product.create({
        data: product
      })
    }

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${sampleProducts.length} products`,
      count: sampleProducts.length
    })
  } catch (error) {
    console.error('Error seeding database:', error)
    return NextResponse.json(
      { error: 'Failed to seed database' },
      { status: 500 }
    )
  }
}
