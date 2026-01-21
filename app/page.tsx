'use client'

import { useState, useEffect } from 'react'
import TaskForm from '@/components/TaskForm'
import TaskCard from '@/components/TaskCard'
import ScheduleView from '@/components/ScheduleView'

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

interface ScheduledTask {
  id: string
  scheduledFor: string
  order: number
  notes?: string | null
  task: Task
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledTask[]>([])
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set())
  const [showForm, setShowForm] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isScheduling, setIsScheduling] = useState(false)

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      if (response.ok) {
        const data = await response.json()
        setTasks(data)
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
  }

  const fetchSchedule = async () => {
    try {
      const tasksResponse = await fetch('/api/tasks')
      if (tasksResponse.ok) {
        const allTasks = await tasksResponse.json()
        const scheduled = allTasks
          .filter((task: Task) => task.scheduledTasks && task.scheduledTasks.length > 0)
          .flatMap((task: Task) =>
            task.scheduledTasks!.map((st) => ({
              id: st.id,
              scheduledFor: st.scheduledFor,
              order: st.order,
              notes: st.notes,
              task,
            }))
          )
        setScheduledTasks(scheduled)
      }
    } catch (error) {
      console.error('Error fetching schedule:', error)
    }
  }

  useEffect(() => {
    fetchTasks()
    fetchSchedule()
  }, [])

  const handleAddTask = async (taskData: {
    title: string
    description?: string
    priority: number
    estimatedMinutes?: number
    isFixedTime?: boolean
    fixedStartTime?: string
    fixedEndTime?: string
    fixedDaysOfWeek?: string
  }) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      })

      if (response.ok) {
        await fetchTasks()
        setShowForm(false)
      }
    } catch (error) {
      console.error('Error adding task:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteTask = async (id: string) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setSelectedTaskIds((prev) => {
          const next = new Set(prev)
          next.delete(id)
          return next
        })
        await fetchTasks()
        await fetchSchedule()
      }
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  const handleScheduleTasks = async () => {
    if (selectedTaskIds.size === 0) {
      alert('Please select at least one task to schedule')
      return
    }

    setIsScheduling(true)
    try {
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskIds: Array.from(selectedTaskIds) }),
      })

      if (response.ok) {
        await fetchTasks()
        await fetchSchedule()
        setSelectedTaskIds(new Set())
      } else {
        const error = await response.json()
        const errorMessage = error.error || 'Failed to schedule tasks'
        
        if (errorMessage.includes('quota')) {
          alert(`OpenAI Quota Exceeded\n\n${errorMessage}\n\nPlease add credits to your OpenAI account at https://platform.openai.com/account/billing`)
        } else {
          alert(`Scheduling Error\n\n${errorMessage}`)
        }
      }
    } catch (error: any) {
      console.error('Error scheduling tasks:', error)
      alert('Failed to schedule tasks. Please check your OpenAI API key and try again.')
    } finally {
      setIsScheduling(false)
    }
  }

  const handleClearSchedule = async () => {
    if (!confirm('Clear all scheduled tasks?')) return

    try {
      const response = await fetch('/api/schedule/clear', {
        method: 'POST',
      })

      if (response.ok) {
        await fetchTasks()
        await fetchSchedule()
      }
    } catch (error) {
      console.error('Error clearing schedule:', error)
    }
  }

  const toggleTaskSelection = (id: string) => {
    setSelectedTaskIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const hasScheduledTasks = scheduledTasks.length > 0

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
            Task Scheduler
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Let AI organize your day intelligently
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Your Tasks
              </h2>
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                {showForm ? 'Cancel' : '+ Add Task'}
              </button>
            </div>

            {showForm && (
              <TaskForm
                onSubmit={handleAddTask}
                onCancel={() => setShowForm(false)}
              />
            )}

            {tasks.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
                <p className="text-gray-500 dark:text-gray-400">
                  No tasks yet. Add your first task to get started!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onDelete={handleDeleteTask}
                    isSelected={selectedTaskIds.has(task.id)}
                    onToggleSelect={toggleTaskSelection}
                  />
                ))}
              </div>
            )}

            {tasks.length > 0 && (
              <div className="flex gap-2 pt-4">
                <button
                  onClick={handleScheduleTasks}
                  disabled={isScheduling || selectedTaskIds.size === 0}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  {isScheduling ? 'Scheduling...' : 'Schedule Selected Tasks'}
                </button>
                {hasScheduledTasks && (
                  <button
                    onClick={handleClearSchedule}
                    className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>

          <div>
            <ScheduleView scheduledTasks={scheduledTasks} />
          </div>
        </div>
      </div>
    </main>
  )
}
