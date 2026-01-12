import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { scheduleTasks } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { taskIds } = body

    if (!Array.isArray(taskIds) || taskIds.length === 0) {
      return NextResponse.json(
        { error: 'taskIds array is required' },
        { status: 400 }
      )
    }

    const tasks = await prisma.task.findMany({
      where: { id: { in: taskIds } },
    })

    if (tasks.length !== taskIds.length) {
      return NextResponse.json(
        { error: 'Some tasks not found' },
        { status: 404 }
      )
    }

    await prisma.scheduledTask.deleteMany({
      where: { taskId: { in: taskIds } },
    })

    const taskInputs = tasks.map(task => ({
      title: task.title,
      description: task.description || undefined,
      priority: task.priority,
      estimatedMinutes: task.estimatedMinutes || undefined,
    }))

    const schedule = await scheduleTasks(taskInputs)

    const scheduledTasks = await Promise.all(
      schedule.map((item, index) => {
        const taskIndex = parseInt(item.taskId)
        if (taskIndex < 0 || taskIndex >= tasks.length) {
          throw new Error(`Invalid task index: ${taskIndex}`)
        }
        return prisma.scheduledTask.create({
          data: {
            taskId: tasks[taskIndex].id,
            scheduledFor: item.scheduledFor,
            order: item.order || index + 1,
            notes: item.notes || null,
          },
        })
      })
    )

    return NextResponse.json({ scheduledTasks })
  } catch (error: any) {
    console.error('Error scheduling tasks:', error)
    
    const errorMessage = error?.message || 'Failed to schedule tasks'
    const statusCode = errorMessage.includes('quota') || errorMessage.includes('rate limit') ? 429 : 500
    
    return NextResponse.json(
      { error: errorMessage },
      { status: statusCode }
    )
  }
}
