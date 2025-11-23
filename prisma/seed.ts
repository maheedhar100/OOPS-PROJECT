import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { indianProducts } from '../lib/indian-products'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'Electronics' },
      update: {},
      create: {
        name: 'Electronics',
        description: 'Electronic devices and accessories',
      },
    }),
    prisma.category.upsert({
      where: { name: 'Clothing' },
      update: {},
      create: {
        name: 'Clothing',
        description: 'Fashion and apparel',
      },
    }),
    prisma.category.upsert({
      where: { name: 'Food & Beverages' },
      update: {},
      create: {
        name: 'Food & Beverages',
        description: 'Food items and drinks',
      },
    }),
    prisma.category.upsert({
      where: { name: 'Home & Garden' },
      update: {},
      create: {
        name: 'Home & Garden',
        description: 'Home improvement and garden supplies',
      },
    }),
    prisma.category.upsert({
      where: { name: 'Books' },
      update: {},
      create: {
        name: 'Books',
        description: 'Books and stationery',
      },
    }),
    prisma.category.upsert({
      where: { name: 'Sports' },
      update: {},
      create: {
        name: 'Sports',
        description: 'Sports and fitness equipment',
      },
    }),
    prisma.category.upsert({
      where: { name: 'Beauty' },
      update: {},
      create: {
        name: 'Beauty',
        description: 'Beauty and personal care products',
      },
    }),
    prisma.category.upsert({
      where: { name: 'Toys' },
      update: {},
      create: {
        name: 'Toys',
        description: 'Toys and games',
      },
    }),
  ])

  // Create a retailer
  const retailerPassword = await bcrypt.hash('password123', 10)
  const retailer = await prisma.user.upsert({
    where: { email: 'retailer@manammart.com' },
    update: {},
    create: {
      email: 'retailer@manammart.com',
      password: retailerPassword,
      name: 'John Retailer',
      phone: '+1234567890',
      role: 'RETAILER',
      address: '123 Hitech City Road',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500081',
    },
  })

  const retailerShop = await prisma.shop.upsert({
    where: { retailerId: retailer.id },
    update: {},
    create: {
      name: "John's Electronics Store",
      description: 'Your trusted electronics retailer',
      address: '123 Hitech City Road',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500081',
      retailerId: retailer.id,
    },
  })

  // Create a wholesaler
  const wholesalerPassword = await bcrypt.hash('password123', 10)
  const wholesaler = await prisma.user.upsert({
    where: { email: 'wholesaler@manammart.com' },
    update: {},
    create: {
      email: 'wholesaler@manammart.com',
      password: wholesalerPassword,
      name: 'Jane Wholesaler',
      phone: '+1234567891',
      role: 'WHOLESALER',
      address: '456 Banjara Hills',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500034',
    },
  })

  const wholesalerShop = await prisma.shop.upsert({
    where: { wholesalerId: wholesaler.id },
    update: {},
    create: {
      name: 'Bulk Supply Co.',
      description: 'Wholesale supplier for retailers',
      address: '456 Banjara Hills',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500034',
      wholesalerId: wholesaler.id,
    },
  })

  // Create Indian e-commerce products
  const categoryMap: { [key: string]: string } = {
    'Electronics': categories[0].id,
    'Clothing': categories[1].id,
    'Food & Beverages': categories[2].id,
    'Home & Garden': categories[3].id,
    'Books': categories.find(c => c.name === 'Books')?.id || categories[0].id,
    'Sports': categories.find(c => c.name === 'Sports')?.id || categories[0].id,
    'Beauty': categories.find(c => c.name === 'Beauty')?.id || categories[0].id,
    'Toys': categories.find(c => c.name === 'Toys')?.id || categories[0].id,
  }

  // Create products from Indian products dataset - split between retailer and wholesaler
  // First 70 products go to retailer
  const retailerProducts = await Promise.all(
    indianProducts.slice(0, 70).map((product) => {
      const categoryId = categoryMap[product.category] || categories[0].id
      return prisma.product.create({
        data: {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          categoryId: categoryId,
          shopId: retailerShop.id,
          isLocal: product.isLocal,
          image: product.image,
        },
      })
    })
  )

  // Remaining products go to wholesaler (for retailers to add as proxy)
  const wholesalerProducts = await Promise.all(
    indianProducts.slice(70).map((product) => {
      const categoryId = categoryMap[product.category] || categories[0].id
      return prisma.product.create({
        data: {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          categoryId: categoryId,
          shopId: wholesalerShop.id,
          isLocal: product.isLocal,
          image: product.image,
        },
      })
    })
  )

  console.log('Database seeded successfully!')
  console.log(`Created ${retailerProducts.length} products for retailer`)
  console.log(`Created ${wholesalerProducts.length} products for wholesaler`)
  console.log('Sample accounts created:')
  console.log('Retailer: retailer@manammart.com / password123')
  console.log('Wholesaler: wholesaler@manammart.com / password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

