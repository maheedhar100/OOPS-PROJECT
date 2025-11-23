import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const sampleRetailers = [
  {
    email: 'retailer1@manammart.com',
    name: 'Tech Store Retailer',
    password: '$2a$10$rKqXqXqXqXqXqXqXqXqXqOqXqXqXqXqXqXqXqXqXqXqXqXqXqXqXq',
    phone: '+91-9876543210',
    role: 'RETAILER' as const,
    address: '123 Tech Street',
    city: 'Hyderabad',
    state: 'Telangana',
    zipCode: '500001',
    shop: {
      name: 'Tech Store',
      description: 'Electronics and gadgets retailer',
      address: '123 Tech Street',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500001',
      latitude: 17.3850,
      longitude: 78.4867,
    },
  },
  {
    email: 'retailer2@manammart.com',
    name: 'Fashion Hub Retailer',
    password: '$2a$10$rKqXqXqXqXqXqXqXqXqXqOqXqXqXqXqXqXqXqXqXqXqXqXqXqXq',
    phone: '+91-9876543211',
    role: 'RETAILER' as const,
    address: '456 Fashion Avenue',
    city: 'Mumbai',
    state: 'Maharashtra',
    zipCode: '400001',
    shop: {
      name: 'Fashion Hub',
      description: 'Clothing and accessories retailer',
      address: '456 Fashion Avenue',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001',
      latitude: 19.0760,
      longitude: 72.8777,
    },
  },
  {
    email: 'retailer3@manammart.com',
    name: 'Home Essentials Retailer',
    password: '$2a$10$rKqXqXqXqXqXqXqXqXqXqOqXqXqXqXqXqXqXqXqXqXqXqXqXqXq',
    phone: '+91-9876543212',
    role: 'RETAILER' as const,
    address: '789 Home Lane',
    city: 'Bangalore',
    state: 'Karnataka',
    zipCode: '560001',
    shop: {
      name: 'Home Essentials',
      description: 'Home and garden products retailer',
      address: '789 Home Lane',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560001',
      latitude: 12.9716,
      longitude: 77.5946,
    },
  },
  {
    email: 'retailer4@manammart.com',
    name: 'Grocery Plus Retailer',
    password: '$2a$10$rKqXqXqXqXqXqXqXqXqXqOqXqXqXqXqXqXqXqXqXqXqXqXqXqXq',
    phone: '+91-9876543213',
    role: 'RETAILER' as const,
    address: '321 Food Street',
    city: 'Delhi',
    state: 'Delhi',
    zipCode: '110001',
    shop: {
      name: 'Grocery Plus',
      description: 'Food and beverages retailer',
      address: '321 Food Street',
      city: 'Delhi',
      state: 'Delhi',
      zipCode: '110001',
      latitude: 28.6139,
      longitude: 77.2090,
    },
  },
  {
    email: 'retailer5@manammart.com',
    name: 'Electro World Retailer',
    password: '$2a$10$rKqXqXqXqXqXqXqXqXqXqOqXqXqXqXqXqXqXqXqXqXqXqXqXqXq',
    phone: '+91-9876543214',
    role: 'RETAILER' as const,
    address: '654 Electronics Road',
    city: 'Chennai',
    state: 'Tamil Nadu',
    zipCode: '600001',
    shop: {
      name: 'Electro World',
      description: 'Electronics and appliances retailer',
      address: '654 Electronics Road',
      city: 'Chennai',
      state: 'Tamil Nadu',
      zipCode: '600001',
      latitude: 13.0827,
      longitude: 80.2707,
    },
  },
]

async function main() {
  console.log('Adding sample retailers...')

  for (const retailerData of sampleRetailers) {
    const { shop, ...userData } = retailerData

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email },
    })

    if (existingUser) {
      console.log(`Retailer ${userData.email} already exists, skipping...`)
      continue
    }

    // Create user and shop
    const user = await prisma.user.create({
      data: {
        ...userData,
        retailerShop: {
          create: shop,
        },
      },
      include: {
        retailerShop: true,
      },
    })

    console.log(`Created retailer: ${user.name} (${user.email}) with shop: ${user.retailerShop?.name}`)
  }

  console.log('✅ Sample retailers added successfully!')
}

main()
  .catch((e) => {
    console.error('Error adding retailers:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

