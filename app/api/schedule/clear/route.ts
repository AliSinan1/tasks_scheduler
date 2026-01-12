import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    await prisma.scheduledTask.deleteMany({})
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error clearing schedule:', error)
    return NextResponse.json(
      { error: 'Failed to clear schedule' },
      { status: 500 }
    )
  }
}
