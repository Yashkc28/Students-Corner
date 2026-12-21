// supabase-api.js
// Supabase Client Initialization and API Data Access Layer

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

// ==========================================
// CONFIGURATION: REPLACE THESE WITH YOUR KEYS
// ==========================================
const SUPABASE_URL = 'https://lfhvmsjwhntszsbmexsp.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_mKX6rItqzwzkRi3oBmoudw_BDldaOL3'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

export const api = {
  // Authentication
  async signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
    return data
  },

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSession() {
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error) throw error
    return session
  },

  // Courses
  async getCourses() {
    const { data, error } = await supabase.from('courses').select('*')
    if (error) throw error
    return data
  },

  async addCourse(course) {
    const { data, error } = await supabase.from('courses').insert([course]).select()
    if (error) throw error
    return data[0]
  },

  // Tasks
  async getTasks() {
    const { data, error } = await supabase.from('tasks').select('*, subtasks(*)')
    if (error) throw error
    return data
  },

  async addTask(task, subtasks = []) {
    const { data, error } = await supabase.from('tasks').insert([task]).select()
    if (error) throw error
    const createdTask = data[0]

    if (subtasks.length > 0) {
      const subsToInsert = subtasks.map(s => ({ ...s, task_id: createdTask.id }))
      await supabase.from('subtasks').insert(subsToInsert)
      createdTask.subtasks = subsToInsert // optimistic
    } else {
      createdTask.subtasks = []
    }
    
    return createdTask
  },

  async updateTask(id, updates) {
    const { data, error } = await supabase.from('tasks').update(updates).eq('id', id).select()
    if (error) throw error
    return data[0]
  },

  async deleteTask(id) {
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) throw error
  },

  // Subtasks
  async updateSubtask(id, updates) {
    const { data, error } = await supabase.from('subtasks').update(updates).eq('id', id).select()
    if (error) throw error
    return data[0]
  },

  // Exams
  async getExams() {
    const { data, error } = await supabase.from('exams').select('*')
    if (error) throw error
    return data
  },

  async addExam(exam) {
    const { data, error } = await supabase.from('exams').insert([exam]).select()
    if (error) throw error
    return data[0]
  },

  // Preferences
  async getPreferences(userId) {
    const { data, error } = await supabase.from('user_preferences').select('*').eq('user_id', userId).single()
    if (error && error.code !== 'PGRST116') throw error // ignore not found
    return data
  },

  async updatePreferences(userId, updates) {
    const { data, error } = await supabase.from('user_preferences').upsert({ user_id: userId, ...updates }).select()
    if (error) throw error
    return data[0]
  }
}