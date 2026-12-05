import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Safe to run again and again: every record is upserted. Nothing is deleted.
// Prices are in whole Kenya shillings and are SAMPLE prices.

const categories = [
  { name: 'Building Materials', slug: 'building-materials' },
  { name: 'Brushes & Files', slug: 'brushes-files' },
  { name: 'Garden & Farm Tools', slug: 'garden-farm-tools' },
  { name: 'Hand Tools', slug: 'hand-tools' },
  { name: 'Equipment', slug: 'equipment' },
];

const users = [
  {
    name: 'Shop Admin',
    email: 'admin@hardwarestore.com',
    role: Role.ADMIN,
    password: process.env.SEED_ADMIN_PASSWORD ?? 'Admin123!',
  },
  {
    name: 'Test Customer',
    email: 'customer@hardwarestore.com',
    role: Role.CUSTOMER,
    password: process.env.SEED_CUSTOMER_PASSWORD ?? 'Customer123!',
  },
];

// `category` is the category slug. The seed turns it into a categoryId.
const products = [
  // Building Materials
  { name: 'Cement', sku: 'BLD-001', price: 800, stock: 120, unit: '50kg bag', category: 'building-materials' },
  { name: 'Lime', sku: 'BLD-002', price: 700, stock: 60, unit: 'bag', category: 'building-materials' },
  { name: 'Red Oxide', sku: 'BLD-003', price: 250, stock: 4, unit: 'kg', category: 'building-materials' },
  { name: 'Water Proof', sku: 'BLD-004', price: 1200, stock: 25, unit: 'tin', category: 'building-materials' },
  { name: 'Binding Wire', sku: 'BLD-005', price: 200, stock: 80, unit: 'kg', category: 'building-materials' },

  // Brushes & Files
  { name: 'Hard Brush', sku: 'BRS-001', price: 150, stock: 40, unit: 'piece', category: 'brushes-files' },
  { name: 'Soft Brush', sku: 'BRS-002', price: 120, stock: 45, unit: 'piece', category: 'brushes-files' },
  { name: 'Black File', sku: 'BRS-003', price: 350, stock: 30, unit: 'piece', category: 'brushes-files' },
  { name: 'Grey File', sku: 'BRS-004', price: 300, stock: 30, unit: 'piece', category: 'brushes-files' },

  // Garden & Farm Tools
  { name: 'Slasher', sku: 'GRD-001', price: 450, stock: 35, unit: 'piece', category: 'garden-farm-tools' },
  { name: 'Panga', sku: 'GRD-002', price: 400, stock: 50, unit: 'piece', category: 'garden-farm-tools' },
  { name: 'Jembe 3LB', sku: 'GRD-003', price: 650, stock: 28, unit: 'piece', category: 'garden-farm-tools' },
  { name: 'Jembe 2.5LB', sku: 'GRD-004', price: 600, stock: 3, unit: 'piece', category: 'garden-farm-tools' },
  { name: 'Garden Rake', sku: 'GRD-005', price: 550, stock: 20, unit: 'piece', category: 'garden-farm-tools' },
  { name: 'Fork Jembe', sku: 'GRD-006', price: 700, stock: 18, unit: 'piece', category: 'garden-farm-tools' },
  { name: 'Spade', sku: 'GRD-007', price: 750, stock: 22, unit: 'piece', category: 'garden-farm-tools' },
  { name: 'Watering Can', sku: 'GRD-008', price: 500, stock: 15, unit: 'piece', category: 'garden-farm-tools' },

  // Hand Tools
  { name: 'Mason Hammer', sku: 'HND-001', price: 600, stock: 25, unit: 'piece', category: 'hand-tools' },
  { name: 'Tape Measure 7.5M', sku: 'HND-002', price: 350, stock: 40, unit: 'piece', category: 'hand-tools' },
  { name: 'Hammer', sku: 'HND-003', price: 450, stock: 33, unit: 'piece', category: 'hand-tools' },
  { name: 'Hand Saw', sku: 'HND-004', price: 700, stock: 16, unit: 'piece', category: 'hand-tools' },
  { name: 'Hack Saw Blade', sku: 'HND-005', price: 120, stock: 6, unit: 'piece', category: 'hand-tools' },

  // Equipment
  { name: 'Wheelbarrow', sku: 'EQP-001', price: 6500, stock: 8, unit: 'piece', category: 'equipment' },
];

// Equipment that customers can hire by the day.
const hireUnits = [
  { name: 'Wheelbarrow A', dailyRate: 200, description: 'Heavy-duty builder wheelbarrow' },
  { name: 'Wheelbarrow B', dailyRate: 200, description: 'Heavy-duty builder wheelbarrow' },
];

async function main() {
  // 1. Categories first: every product needs a category that already exists.
  const categoryIdBySlug = new Map<string, number>();
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: c,
    });
    categoryIdBySlug.set(c.slug, row.id);
  }

  // 2. Users.
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role, password: hash },
      create: { name: u.name, email: u.email, role: u.role, password: hash },
    });
  }

  // 3. Products, matched by unique SKU.
  for (const p of products) {
    const categoryId = categoryIdBySlug.get(p.category);
    if (categoryId === undefined) {
      throw new Error(`Unknown category slug "${p.category}" for "${p.name}"`);
    }
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: { name: p.name, price: p.price, stock: p.stock, unit: p.unit, categoryId },
      create: {
        name: p.name,
        sku: p.sku,
        price: p.price,
        stock: p.stock,
        unit: p.unit,
        categoryId,
      },
    });
  }

  // 4. Hire units, matched by unique name.
  for (const h of hireUnits) {
    await prisma.hireUnit.upsert({
      where: { name: h.name },
      update: { dailyRate: h.dailyRate, description: h.description },
      create: h,
    });
  }

  // 5. Report totals. Running the seed twice must print the same numbers.
  const [catCount, userCount, productCount, hireCount] = await Promise.all([
    prisma.category.count(),
    prisma.user.count(),
    prisma.product.count(),
    prisma.hireUnit.count(),
  ]);
  console.log(
    `Seed complete: ${catCount} categories, ${productCount} products, ${userCount} users, ${hireCount} hire units.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });