import * as supabaseApi from './supabaseApi';
import { expressApi } from './expressApi';
import type { Task, TaskFilters } from '../types';

export type { TaskFilters };

export const taskApi = {
  list: (_userId: string, filters?: TaskFilters) => expressApi.getTasks(filters),
  listSubtasks: (parentId: string) => supabaseApi.getSubtasks(parentId),
  create: (input: Partial<Task>) => supabaseApi.createTask(input),
  update: (taskId: string, updates: Partial<Task>) => expressApi.updateTask(taskId, updates),
  complete: (taskId: string) => expressApi.completeTask(taskId),
  reopen: (taskId: string) => supabaseApi.reopenTask(taskId),
  softDelete: (taskId: string) => supabaseApi.deleteTask(taskId),
  hardDelete: (taskId: string) => supabaseApi.deleteTask(taskId, true),
  restore: (taskId: string) => supabaseApi.restoreTask(taskId),
};
