import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.task.delete({
      where: { id: params.id },
    })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting task:', error)
    
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      { error: 'Failed to delete task' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { 
      title, 
      description, 
      priority, 
      estimatedMinutes,
      isFixedTime,
      fixedStartTime,
      fixedEndTime,
      fixedDaysOfWeek
    } = body

    const task = await prisma.task.update({
      where: { id: params.id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(priority !== undefined && { priority }),
        ...(estimatedMinutes !== undefined && { estimatedMinutes }),
        ...(isFixedTime !== undefined && { isFixedTime }),
        ...(fixedStartTime !== undefined && { fixedStartTime }),
        ...(fixedEndTime !== undefined && { fixedEndTime }),
        ...(fixedDaysOfWeek !== undefined && { fixedDaysOfWeek }),
      },
    })

    return NextResponse.json(task)
  } catch (error) {
    console.error('Error updating task:', error)
    return NextResponse.json(
      { error: 'Failed to update task' },
      { status: 500 }
    )
  }
}
