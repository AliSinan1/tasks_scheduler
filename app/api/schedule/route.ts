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

    const currentDate = new Date()
    const currentDayOfWeek = currentDate.getDay()
    
    const fixedTimeTasks: Array<{ taskId: string; scheduledFor: Date; order: number }> = []
    const flexibleTasks: Array<{ task: any; index: number }> = []

    tasks.forEach((task, index) => {
      if (task.isFixedTime && task.fixedStartTime && task.fixedEndTime && task.fixedDaysOfWeek) {
        const days = task.fixedDaysOfWeek.split(',').map(d => parseInt(d.trim()))
        const [startHour, startMinute] = task.fixedStartTime.split(':').map(Number)
        const [endHour, endMinute] = task.fixedEndTime.split(':').map(Number)

        days.forEach((day) => {
          const scheduledDate = new Date(currentDate)
          let daysUntil = (day - currentDayOfWeek + 7) % 7
          
          if (daysUntil === 0 && currentDate.getHours() * 60 + currentDate.getMinutes() >= startHour * 60 + startMinute) {
            daysUntil = 7
          }
          
          scheduledDate.setDate(currentDate.getDate() + daysUntil)
          scheduledDate.setHours(startHour, startMinute, 0, 0)

          fixedTimeTasks.push({
            taskId: task.id,
            scheduledFor: scheduledDate,
            order: fixedTimeTasks.length + 1,
          })
        })
      } else {
        flexibleTasks.push({ task, index })
      }
    })

    const taskInputs = flexibleTasks.map(({ task }) => ({
      title: task.title,
      description: task.description || undefined,
      priority: task.priority,
      estimatedMinutes: task.estimatedMinutes || undefined,
      isFixedTime: task.isFixedTime || undefined,
      fixedStartTime: task.fixedStartTime || undefined,
      fixedEndTime: task.fixedEndTime || undefined,
      fixedDaysOfWeek: task.fixedDaysOfWeek || undefined,
    }))

    const aiSchedule = flexibleTasks.length > 0 ? await scheduleTasks(taskInputs) : []

    const allScheduledTasks = [
      ...fixedTimeTasks.map((item) => ({
        taskId: item.taskId,
        scheduledFor: item.scheduledFor,
        order: item.order,
        notes: 'Fixed time task',
      })),
      ...aiSchedule.map((item) => {
        const originalIndex = flexibleTasks[parseInt(item.taskId)].index
        return {
          taskId: tasks[originalIndex].id,
          scheduledFor: item.scheduledFor,
          order: item.order + fixedTimeTasks.length,
          notes: item.notes,
        }
      }),
    ]

    const scheduledTasks = await Promise.all(
      allScheduledTasks.map((item) =>
        prisma.scheduledTask.create({
          data: {
            taskId: item.taskId,
            scheduledFor: item.scheduledFor,
            order: item.order,
            notes: item.notes || null,
          },
        })
      )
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
