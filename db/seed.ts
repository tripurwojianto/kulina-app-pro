import { db } from '../src/lib/db'
import ZAI from 'z-ai-web-dev-sdk'
import fs from 'fs'
import path from 'path'

const foodProducts = [
  {
    name: 'Nasi Goreng Spesial',
    description: 'Fried rice with chicken, egg, vegetables, and special spices',
    price: 25000,
    category: 'Main Course',
    prompt: 'Delicious Indonesian Nasi Goreng special fried rice with chicken, egg, vegetables, top view food photography, appetizing'
  },
  {
    name: 'Mie Ayam Bakso',
    description: 'Noodles with chicken meatballs in savory broth',
    price: 22000,
    category: 'Main Course',
    prompt: 'Bowl of Mie Ayam Bakso Indonesian noodles with chicken meatballs, savory broth, garnish with green onions, top view, food photography'
  },
  {
    name: 'Sate Ayam',
    description: 'Grilled chicken skewers with peanut sauce',
    price: 28000,
    category: 'Main Course',
    prompt: 'Indonesian Sate Ayam grilled chicken skewers on wooden sticks, served with peanut sauce and rice cakes, food photography'
  },
  {
    name: 'Gado-Gado',
    description: 'Mixed vegetable salad with peanut dressing',
    price: 20000,
    category: 'Main Course',
    prompt: 'Indonesian Gado-Gado mixed vegetable salad with peanut sauce dressing, lontong rice cakes, tempeh, tofu, top view, food photography'
  },
  {
    name: 'Bakso Kuah',
    description: 'Beef meatballs in rich broth with noodles',
    price: 18000,
    category: 'Main Course',
    prompt: 'Bowl of Indonesian Bakso beef meatballs in rich broth with yellow noodles, bok choy, garnished with fried shallots, food photography'
  },
  {
    name: 'Es Teh Manis',
    description: 'Sweet iced tea',
    price: 5000,
    category: 'Beverage',
    prompt: 'Glass of sweet iced tea Es Teh Manis, condensation on glass, ice cubes, lime slice, refreshing drink photography'
  },
  {
    name: 'Es Jeruk',
    description: 'Fresh orange juice with ice',
    price: 12000,
    category: 'Beverage',
    prompt: 'Glass of fresh orange juice Es Jeruk with ice cubes, citrus slices, refreshing drink photography'
  },
  {
    name: 'Kopi Susu',
    description: 'Indonesian milk coffee',
    price: 15000,
    category: 'Beverage',
    prompt: 'Glass of Indonesian Kopi Susu milk coffee, layered, latte art on top, cafe photography'
  },
  {
    name: 'Es Campur',
    description: 'Mixed ice dessert with fruits and syrup',
    price: 18000,
    category: 'Dessert',
    prompt: 'Bowl of Indonesian Es Campur mixed ice dessert with avocado, jackfruit, coconut, grass jelly, colorful syrup, dessert photography'
  },
  {
    name: 'Pisang Goreng',
    description: 'Fried banana fritters',
    price: 12000,
    category: 'Snack',
    prompt: 'Plate of Indonesian Pisang Goreng fried banana fritters, golden brown, crispy, served with sugar, food photography'
  },
  {
    name: 'Tahu Goreng',
    description: 'Fried tofu with sweet soy sauce',
    price: 8000,
    category: 'Snack',
    prompt: 'Plate of fried tofu Tahu Goreng with sweet kecap soy sauce, cucumber, chili, Indonesian food photography'
  },
  {
    name: 'Tempe Goreng',
    description: 'Fried tempeh with spices',
    price: 10000,
    category: 'Snack',
    prompt: 'Plate of fried tempeh Tempe Goreng with spices, golden brown, crispy, Indonesian food photography'
  },
  {
    name: 'Lumpia Goreng',
    description: 'Fried spring rolls filled with vegetables',
    price: 15000,
    category: 'Appetizer',
    prompt: 'Plate of Indonesian Lumpia Goreng fried spring rolls, golden brown, crispy, filled with vegetables, food photography'
  },
  {
    name: 'Soto Ayam',
    description: 'Yellow chicken soup with turmeric',
    price: 24000,
    category: 'Main Course',
    prompt: 'Bowl of Indonesian Soto Ayam yellow chicken soup with turmeric broth, rice cake, egg, chicken, sprouts, food photography'
  },
  {
    name: 'Rendang Daging',
    description: 'Slow-cooked beef in coconut milk and spices',
    price: 35000,
    category: 'Main Course',
    prompt: 'Plate of Indonesian Rendang slow-cooked beef in rich coconut milk and spices, dark brown, tender, food photography'
  },
  {
    name: 'Martabak Manis',
    description: 'Sweet Indonesian pancake with chocolate and cheese',
    price: 25000,
    category: 'Dessert',
    prompt: 'Slice of Indonesian Martabak Manis sweet pancake with chocolate sprinkles, cheese, condensed milk, dessert photography'
  }
]

async function generateAndSaveImage(prompt: string, filename: string) {
  const zai = await ZAI.create()
  const response = await zai.images.generations.create({
    prompt,
    size: '1024x1024'
  })

  const imageBase64 = response.data[0].base64
  const buffer = Buffer.from(imageBase64, 'base64')

  const outputDir = path.join(process.cwd(), 'public', 'food-images')
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true })
  }

  const outputPath = path.join(outputDir, filename)
  fs.writeFileSync(outputPath, buffer)

  return `/food-images/${filename}`
}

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
  console.log('Set default WhatsApp number')

  // Generate images and create products
  for (let i = 0; i < foodProducts.length; i++) {
    const product = foodProducts[i]
    const filename = `food_${i + 1}.png`

    console.log(`Generating image for: ${product.name}`)
    const imagePath = await generateAndSaveImage(product.prompt, filename)

    await db.product.create({
      data: {
        name: product.name,
        description: product.description,
        price: product.price,
        image: imagePath,
        category: product.category,
        available: true
      }
    })

    console.log(`✓ Created product: ${product.name}`)
  }

  console.log('✓ Seed completed!')
}

seed()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
