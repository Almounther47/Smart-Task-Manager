/**
 * Task data layer access.
 *
 * Delegates to the real Supabase API when credentials are configured,
 * otherwise to the in-browser mock. Hooks and UI only ever see this module.
 */
import * as mock from './mockDb';
import * as real from './supabaseApi';
import { isSupabaseConfigured } from './supabase';
import type { Task } from '../types';
import type { TaskFilters } from './mockDb';

export type { TaskFilters };

const backend = isSupabaseConfigured ? real : mock;

export const taskApi = {
  list: (userId: string, filters?: TaskFilters) => backend.getTasks(userId, filters),
  listSubtasks: (parentId: string) => backend.getSubtasks(parentId),
  create: (input: Partial<Task>) => backend.createTask(input),
  update: (taskId: string, updates: Partial<Task>) => backend.updateTask(taskId, updates),
  complete: (taskId: string) => backend.completeTask(taskId),
  reopen: (taskId: string) => backend.reopenTask(taskId),
  softDelete: (taskId: string) => backend.deleteTask(taskId),
  hardDelete: (taskId: string) => backend.deleteTask(taskId, true),
  restore: (taskId: string) => backend.restoreTask(taskId),
};
