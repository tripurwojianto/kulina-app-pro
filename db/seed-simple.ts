import { db } from '../src/lib/db'

// Sample food products with placeholder images
// These will be replaced with AI-generated images later
const foodProducts = [
  {
    name: 'Nasi Goreng Spesial',
    description: 'Fried rice with chicken, egg, vegetables, and special spices',
    price: 25000,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&h=400&fit=crop'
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
    image: 'https://images.unsplash.com/photo-1529563021893-cc83c992d75d?w=400&h=400&fit=crop'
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
    image: 'https://images.unsplash.com/photo-1563729768-6af7c7f1e22a?w=400&h=400&fit=crop'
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
  }
]

async function seed() {
  console.log('Starting seed...')

  // Clear existing products
  await db.product.deleteMany({})
  console.log('Cleared existing products')

  // Set default WhatsApp number
  await db.setting.upsert({
    where: { key: 'whatsapp_number' },
    update: { value: '6281234567890' },
    create: { key: 'whatsapp_number', value: '6281234567890' }
  })
  console.log('Set default WhatsApp number: 6281234567890')

  // Create products
  for (const product of foodProducts) {
    await db.product.create({
      data: {
        name: product.name,
        description: product.description,
        price: product.price,
        image: product.image,
        category: product.category,
        available: true
      }
    })

    console.log(`✓ Created product: ${product.name}`)
  }

  console.log(`✓ Seed completed! Created ${foodProducts.length} products.`)
}

seed()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
