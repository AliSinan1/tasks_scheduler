'use client'

import { useState } from 'react'

interface TaskFormProps {
  onSubmit: (task: {
    title: string
    description?: string
    priority: number
    estimatedMinutes?: number
    isFixedTime?: boolean
    fixedStartTime?: string
    fixedEndTime?: string
    fixedDaysOfWeek?: string
  }) => void
  onCancel?: () => void
}

export default function TaskForm({ onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState(3)
  const [estimatedMinutes, setEstimatedMinutes] = useState('')
  const [isFixedTime, setIsFixedTime] = useState(false)
  const [fixedStartTime, setFixedStartTime] = useState('')
  const [fixedEndTime, setFixedEndTime] = useState('')
  const [selectedDays, setSelectedDays] = useState<Set<number>>(new Set())

  const daysOfWeek = [
    { value: 0, label: 'Sunday' },
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
  ]

  const toggleDay = (day: number) => {
    setSelectedDays((prev) => {
      const next = new Set(prev)
      if (next.has(day)) {
        next.delete(day)
      } else {
        next.add(day)
      }
      return next
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    if (isFixedTime && (!fixedStartTime || !fixedEndTime || selectedDays.size === 0)) {
      alert('Please provide start time, end time, and at least one day for fixed-time tasks.')
      return
    }

    onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      estimatedMinutes: estimatedMinutes ? parseInt(estimatedMinutes) : undefined,
      isFixedTime: isFixedTime || undefined,
      fixedStartTime: isFixedTime ? fixedStartTime : undefined,
      fixedEndTime: isFixedTime ? fixedEndTime : undefined,
      fixedDaysOfWeek: isFixedTime && selectedDays.size > 0 
        ? Array.from(selectedDays).sort().join(',') 
        : undefined,
    })

    setTitle('')
    setDescription('')
    setPriority(3)
    setEstimatedMinutes('')
    setIsFixedTime(false)
    setFixedStartTime('')
    setFixedEndTime('')
    setSelectedDays(new Set())
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Task Title *
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          placeholder="Enter task title"
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          placeholder="Optional description"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Priority (1-5)
          </label>
          <input
            id="priority"
            type="number"
            min="1"
            max="5"
            value={priority}
            onChange={(e) => setPriority(parseInt(e.target.value) || 3)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="estimatedMinutes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Estimated Minutes
          </label>
          <input
            id="estimatedMinutes"
            type="number"
            min="1"
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            placeholder="Optional"
          />
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex items-center gap-2 mb-4">
          <input
            id="isFixedTime"
            type="checkbox"
            checked={isFixedTime}
            onChange={(e) => setIsFixedTime(e.target.checked)}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
          <label htmlFor="isFixedTime" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            This task has a fixed time period
          </label>
        </div>

        {isFixedTime && (
          <div className="space-y-4 pl-7">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fixedStartTime" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Start Time *
                </label>
                <input
                  id="fixedStartTime"
                  type="time"
                  value={fixedStartTime}
                  onChange={(e) => setFixedStartTime(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required={isFixedTime}
                />
              </div>

              <div>
                <label htmlFor="fixedEndTime" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  End Time *
                </label>
                <input
                  id="fixedEndTime"
                  type="time"
                  value={fixedEndTime}
                  onChange={(e) => setFixedEndTime(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required={isFixedTime}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Days of Week *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {daysOfWeek.map((day) => (
                  <label
                    key={day.value}
                    className="flex items-center gap-2 p-2 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedDays.has(day.value)}
                      onChange={() => toggleDay(day.value)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{day.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Add Task
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
