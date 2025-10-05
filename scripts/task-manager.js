#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(__dirname, '..', 'tasks.json');

function loadTasks() {
  const data = fs.readFileSync(TASKS_FILE, 'utf8');
  return JSON.parse(data);
}

function saveTasks(tasks) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
}

function listTasks() {
  const tasks = loadTasks();
  console.log('\n📋 Available Tasks:\n');
  tasks.forEach((task, index) => {
    const statusEmoji = {
      pending: '⏳',
      in_progress: '🔄',
      completed: '✅',
      blocked: '🚫',
      cancelled: '❌'
    }[task.status] || '❓';

    console.log(`${statusEmoji} [${index + 1}] ${task.title}`);
    console.log(`   Status: ${task.status}`);
    console.log(`   Priority: ${task.priority}`);
    console.log(`   ID: ${task.id}`);
    console.log('');
  });
}

function startTask(taskId) {
  const tasks = loadTasks();
  const task = tasks.find(t => t.id === taskId);

  if (!task) {
    console.error(`❌ Task with ID ${taskId} not found`);
    return;
  }

  if (task.status === 'in_progress') {
    console.log(`⚠️  Task "${task.title}" is already in progress`);
    return;
  }

  task.status = 'in_progress';
  saveTasks(tasks);
  console.log(`🚀 Started task: ${task.title}`);
}

function completeTask(taskId, result) {
  const tasks = loadTasks();
  const task = tasks.find(t => t.id === taskId);

  if (!task) {
    console.error(`❌ Task with ID ${taskId} not found`);
    return;
  }

  task.status = 'completed';
  task.ai_result = result || 'Task completed';
  saveTasks(tasks);
  console.log(`✅ Completed task: ${task.title}`);
}

function cancelTask(taskId, reason) {
  const tasks = loadTasks();
  const task = tasks.find(t => t.id === taskId);

  if (!task) {
    console.error(`❌ Task with ID ${taskId} not found`);
    return;
  }

  task.status = 'cancelled';
  task.ai_result = reason || 'Task cancelled';
  saveTasks(tasks);
  console.log(`❌ Cancelled task: ${task.title}`);
}

const command = process.argv[2];
const arg1 = process.argv[3];
const arg2 = process.argv.slice(4).join(' ');

switch (command) {
  case 'list-tasks':
    listTasks();
    break;
  case 'start-task':
    if (!arg1) {
      console.error('❌ Please provide a task ID');
      process.exit(1);
    }
    startTask(arg1);
    break;
  case 'complete-task':
    if (!arg1) {
      console.error('❌ Please provide a task ID');
      process.exit(1);
    }
    completeTask(arg1, arg2);
    break;
  case 'cancel-task':
    if (!arg1) {
      console.error('❌ Please provide a task ID');
      process.exit(1);
    }
    cancelTask(arg1, arg2);
    break;
  default:
    console.log('Usage:');
    console.log('  task-manager list-tasks');
    console.log('  task-manager start-task <task_id>');
    console.log('  task-manager complete-task <task_id> "description"');
    console.log('  task-manager cancel-task <task_id> "reason"');
}
