'use client'

import { format } from 'date-fns'

interface ScheduledTask {
  id: string
  scheduledFor: string
  order: number
  notes?: string | null
  task: {
    id: string
    title: string
    description?: string | null
    priority: number
    estimatedMinutes?: number | null
    isFixedTime?: boolean
    fixedStartTime?: string | null
    fixedEndTime?: string | null
  }
}

interface ScheduleViewProps {
  scheduledTasks: ScheduledTask[]
}

export default function ScheduleView({ scheduledTasks }: ScheduleViewProps) {
  if (scheduledTasks.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">
          No tasks scheduled yet. Add tasks and click "Schedule Tasks" to get started.
        </p>
      </div>
    )
  }

  const sortedTasks = [...scheduledTasks].sort((a, b) => a.order - b.order)

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Today's Schedule
      </h2>
      <div className="space-y-4">
        {sortedTasks.map((scheduledTask) => {
          const scheduledTime = new Date(scheduledTask.scheduledFor)
          const priorityColors = {
            1: 'border-l-red-500',
            2: 'border-l-orange-500',
            3: 'border-l-yellow-500',
            4: 'border-l-blue-500',
            5: 'border-l-gray-500',
          }

          const isFixedTime = scheduledTask.task.isFixedTime && scheduledTask.task.fixedStartTime && scheduledTask.task.fixedEndTime
          const borderColor = isFixedTime 
            ? 'border-l-purple-500' 
            : priorityColors[scheduledTask.task.priority as keyof typeof priorityColors] || priorityColors[3]

          return (
            <div
              key={scheduledTask.id}
              className={`border-l-4 ${borderColor} ${isFixedTime ? 'bg-purple-50 dark:bg-purple-900/20' : 'bg-gray-50 dark:bg-gray-700'} rounded-r-lg p-4`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      {format(scheduledTime, 'h:mm a')}
                      {isFixedTime && scheduledTask.task.fixedEndTime && (
                        <span className="ml-1 text-purple-600 dark:text-purple-400">
                          - {scheduledTask.task.fixedEndTime}
                        </span>
                      )}
                    </span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {scheduledTask.task.title}
                    </span>
                    {isFixedTime && (
                      <span className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-800 text-purple-800 dark:text-purple-200 rounded font-medium">
                        Fixed Time
                      </span>
                    )}
                  </div>
                  {scheduledTask.task.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {scheduledTask.task.description}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    {scheduledTask.task.estimatedMinutes && (
                      <span className="text-xs px-2 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded">
                        {scheduledTask.task.estimatedMinutes} min
                      </span>
                    )}
                    <span className="text-xs px-2 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded">
                      Priority {scheduledTask.task.priority}
                    </span>
                  </div>
                  {scheduledTask.notes && (
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2 italic">
                      {scheduledTask.notes}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
