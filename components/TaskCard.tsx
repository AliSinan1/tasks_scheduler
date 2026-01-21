'use client'

interface Task {
  id: string
  title: string
  description?: string | null
  priority: number
  estimatedMinutes?: number | null
  isFixedTime?: boolean
  fixedStartTime?: string | null
  fixedEndTime?: string | null
  fixedDaysOfWeek?: string | null
  scheduledTasks?: Array<{
    id: string
    scheduledFor: string
    order: number
    notes?: string | null
  }>
}

interface TaskCardProps {
  task: Task
  onDelete: (id: string) => void
  isSelected: boolean
  onToggleSelect: (id: string) => void
}

export default function TaskCard({ task, onDelete, isSelected, onToggleSelect }: TaskCardProps) {
  const scheduledTask = task.scheduledTasks?.[0]
  const scheduledTime = scheduledTask
    ? new Date(scheduledTask.scheduledFor).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      })
    : null

  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const fixedDays = task.fixedDaysOfWeek
    ? task.fixedDaysOfWeek.split(',').map(d => daysOfWeek[parseInt(d.trim())]).join(', ')
    : null

  const priorityColors = {
    1: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    2: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    3: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    4: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    5: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
  }

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border-2 transition-all cursor-pointer ${
        isSelected
          ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800'
          : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
      }`}
      onClick={() => onToggleSelect(task.id)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onToggleSelect(task.id)}
              onClick={(e) => e.stopPropagation()}
              className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
            />
            <h3 className="font-semibold text-lg text-gray-900 dark:text-white truncate">
              {task.title}
            </h3>
          </div>

          {task.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[task.priority as keyof typeof priorityColors] || priorityColors[3]}`}
            >
              Priority {task.priority}
            </span>
            {task.estimatedMinutes && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs font-medium">
                {task.estimatedMinutes} min
              </span>
            )}
            {task.isFixedTime && task.fixedStartTime && task.fixedEndTime && (
              <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full text-xs font-medium">
                Fixed: {task.fixedStartTime} - {task.fixedEndTime}
              </span>
            )}
            {scheduledTime && (
              <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full text-xs font-medium">
                {scheduledTime}
              </span>
            )}
          </div>

          {task.isFixedTime && fixedDays && (
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-2 font-medium">
              📅 {fixedDays}
            </p>
          )}

          {scheduledTask?.notes && (
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2 italic">
              {scheduledTask.notes}
            </p>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(task.id)
          }}
          className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors p-1"
          aria-label="Delete task"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
