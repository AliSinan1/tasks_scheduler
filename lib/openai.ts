import OpenAI from 'openai'

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set')
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface TaskInput {
  title: string
  description?: string
  priority?: number
  estimatedMinutes?: number
  isFixedTime?: boolean
  fixedStartTime?: string
  fixedEndTime?: string
  fixedDaysOfWeek?: string
}

export async function scheduleTasks(tasks: TaskInput[]): Promise<Array<{
  taskId: string
  scheduledFor: Date
  order: number
  notes?: string
}>> {
  const currentTime = new Date()
  const currentHour = currentTime.getHours()
  const currentMinute = currentTime.getMinutes()
  
  const fixedTimeTasks = tasks.filter(t => t.isFixedTime && t.fixedStartTime && t.fixedEndTime)
  const flexibleTasks = tasks.filter(t => !t.isFixedTime || !t.fixedStartTime || !t.fixedEndTime)

  const fixedTimeInfo = fixedTimeTasks.length > 0
    ? `\n\nIMPORTANT: The following tasks have fixed time periods and cannot be rescheduled:\n${fixedTimeTasks.map((task, idx) => 
        `- ${task.title}: ${task.fixedStartTime} - ${task.fixedEndTime}${task.fixedDaysOfWeek ? ` on ${task.fixedDaysOfWeek.split(',').map(d => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][parseInt(d.trim())]).join(', ')}` : ''}`
      ).join('\n')}\n\nSchedule the flexible tasks around these fixed-time commitments.`
    : ''

  const tasksDescription = flexibleTasks.map((task, index) => 
    `${index + 1}. ${task.title}${task.description ? ` - ${task.description}` : ''}${task.priority ? ` (Priority: ${task.priority}/5)` : ''}${task.estimatedMinutes ? ` (Estimated: ${task.estimatedMinutes} min)` : ''}`
  ).join('\n')

  const numTasks = flexibleTasks.length
  const validIndices = Array.from({ length: numTasks }, (_, i) => i).join(', ')

  const prompt = `You are an intelligent task scheduler. Given the current time is ${currentHour}:${currentMinute.toString().padStart(2, '0')}, schedule these ${numTasks} flexible tasks optimally for today:${fixedTimeInfo}

${tasksDescription}

IMPORTANT: Valid task indices are 0 to ${numTasks - 1} (${validIndices}). Only use these indices.

Consider:
- Task priorities (1-5, where 1 is highest)
- Estimated durations
- Logical ordering (e.g., morning routines before work tasks)
- Energy levels throughout the day
- Dependencies between tasks

Return a JSON object with a "schedule" array where each item has:
- taskIndex: MUST be a valid index from 0 to ${numTasks - 1} (0-based from the task list above)
- scheduledHour: hour of day (0-23) when to start
- scheduledMinute: minute (0-59) when to start
- order: sequence number (1, 2, 3...)
- notes: optional brief scheduling rationale

Example format (for ${numTasks} tasks, valid indices are 0-${numTasks - 1}):
{
  "schedule": [
    {"taskIndex": 0, "scheduledHour": 9, "scheduledMinute": 0, "order": 1, "notes": "High priority morning task"},
    {"taskIndex": 1, "scheduledHour": 10, "scheduledMinute": 30, "order": 2, "notes": "After morning routine"}
  ]
}

Return ONLY valid JSON, no other text.`

  const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo'

  try {
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are a helpful task scheduling assistant. Always return valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    const cleanedContent = content.trim().replace(/^```json\n?/g, '').replace(/\n?```$/g, '').trim()
    const parsed = JSON.parse(cleanedContent)
    const schedule = parsed.schedule || (Array.isArray(parsed) ? parsed : [])

    const validSchedule = schedule
      .filter((item: any) => {
        const taskIndex = item.taskIndex
        if (typeof taskIndex !== 'number' || taskIndex < 0 || taskIndex >= flexibleTasks.length) {
          console.warn(`Filtering out invalid task index: ${taskIndex} (valid range: 0-${flexibleTasks.length - 1})`)
          return false
        }
        return true
      })
      .map((item: any) => {
        const taskIndex = item.taskIndex
        const task = flexibleTasks[taskIndex]

        const scheduledFor = new Date()
        scheduledFor.setHours(item.scheduledHour || 9, item.scheduledMinute || 0, 0, 0)
        
        if (scheduledFor < currentTime) {
          scheduledFor.setDate(scheduledFor.getDate() + 1)
        }

        return {
          taskId: taskIndex.toString(),
          scheduledFor,
          order: item.order || 0,
          notes: item.notes,
        }
      })

    if (validSchedule.length === 0) {
      throw new Error('No valid task schedules were returned from OpenAI. Please try again.')
    }

    return validSchedule
  } catch (error: any) {
    console.error('OpenAI scheduling error:', error)
    
    if (error?.code === 'insufficient_quota') {
      throw new Error('OpenAI quota exceeded. Please check your billing and add credits to your account.')
    }
    
    if (error?.code === 'model_not_found') {
      throw new Error(`OpenAI model not found or not accessible. Please check your OPENAI_MODEL setting.`)
    }
    
    if (error?.status === 429) {
      throw new Error('OpenAI rate limit exceeded. Please try again in a moment.')
    }
    
    if (error?.message) {
      throw new Error(`OpenAI error: ${error.message}`)
    }
    
    throw new Error('Failed to schedule tasks with AI. Please check your OpenAI API key and account status.')
  }
}
