const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function test() {
  console.log('=== Prisma Direct Test ===')
  try {
    const user = await prisma.user.findUnique({ where: { email: 'test@tesol.com' } })
    console.log('User found:', user ? `ID=${user.id}, email=${user.email}` : 'NULL')
    
    if (user) {
      console.log('Password hash in DB:', user.password.substring(0, 30) + '...')
      console.log('Hash algorithm:', user.password.startsWith('$2a$') || user.password.startsWith('$2b$') ? 'bcrypt OK' : 'UNKNOWN!')
      
      const valid = await bcrypt.compare('123456', user.password)
      console.log('Password valid:', valid)
    }
    
    await prisma.$disconnect()
    process.exit(0)
  } catch (e) {
    console.error('Error:', e.message)
    console.error(e.stack)
    await prisma.$disconnect()
    process.exit(1)
  }
}

test()
