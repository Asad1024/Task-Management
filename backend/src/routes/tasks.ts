import express from 'express';
import { taskSchema } from '../lib/validations';
import { ZodError } from 'zod';
import { validateDatabaseUrl, getConnectionInfo, parseDatabaseUrl } from '../lib/db';
import { authenticateToken, AuthRequest } from '../middlewares/auth';
import mysql, { ResultSetHeader, RowDataPacket } from 'mysql2/promise';

const router = express.Router();

// GET /api/tasks - Get all tasks for the authenticated user
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;

    if (!validateDatabaseUrl()) {
      return res.status(500).json({ 
        error: "DATABASE_URL is not configured", 
        connectionInfo: getConnectionInfo() 
      });
    }

    // Try ORM first
    try {
      const taskModule = await import('../models/Task');
      if (taskModule && typeof taskModule.ensureInitialized === 'function') {
        await taskModule.ensureInitialized();
      }

      const TaskModel = taskModule.default;
      const tasks = await TaskModel.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'title', 'description', 'completed', 'status', 'dueDate', 'userId', 'createdAt', 'updatedAt'],
      });

      return res.json({ tasks });
    } catch (ormErr) {
      // Fallback to raw MySQL query
      try {
        const { username, password, host, port, database } = parseDatabaseUrl();
        const pool = mysql.createPool({ 
          host, port, user: username, password, database, 
          waitForConnections: true, connectionLimit: 5 
        });
        
        const [rows] = await pool.execute(
          'SELECT id, title, description, completed, status, dueDate, userId, createdAt, updatedAt FROM `Task` WHERE userId = ? ORDER BY createdAt DESC',
          [userId]
        );
        
        await pool.end();
        const tasks = Array.isArray(rows) ? rows : [];
        return res.json({ tasks });
      } catch (mysqlErr) {
        return res.status(500).json({ error: 'Failed to fetch tasks' });
      }
    }

  } catch (error) {
    // console.error('Error fetching tasks:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/tasks - Create a new task
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const validatedData = taskSchema.parse(req.body);

    if (!validateDatabaseUrl()) {
      return res.status(500).json({ 
        error: "DATABASE_URL is not configured", 
        connectionInfo: getConnectionInfo() 
      });
    }

    // Try ORM first
    try {
      const taskModule = await import('../models/Task');
      if (taskModule && typeof taskModule.ensureInitialized === 'function') {
        await taskModule.ensureInitialized();
      }

      const TaskModel = taskModule.default;
      const task = await TaskModel.create({
        title: validatedData.title,
        description: validatedData.description,
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
        userId,
        completed: false,
        status: validatedData.status || 'pending',
      });

      return res.status(201).json({ task });
    } catch (ormErr) {
      // Fallback to raw MySQL query
      try {
        const { username, password, host, port, database } = parseDatabaseUrl();
        const pool = mysql.createPool({ 
          host, port, user: username, password, database, 
          waitForConnections: true, connectionLimit: 5 
        });
        
        const [result] = await pool.execute<ResultSetHeader>(
          'INSERT INTO `Task` (title, description, completed, status, dueDate, userId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
          [validatedData.title, validatedData.description || null, false, validatedData.status || 'pending', validatedData.dueDate || null, userId]
        );
        
        const [taskRows] = await pool.execute<RowDataPacket[]>(
          'SELECT * FROM `Task` WHERE id = ?',
          [result.insertId]
        );
        
        await pool.end();
        const task = Array.isArray(taskRows) && taskRows.length > 0 ? taskRows[0] : null;
        return res.status(201).json({ task });
      } catch (mysqlErr) {
        // console.error('MySQL fallback failed:', mysqlErr);
        return res.status(500).json({ error: 'Failed to create task' });
      }
    }

  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }

    // console.error('Error creating task:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/tasks/:id - Get a specific task
router.get('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const taskId = parseInt(req.params.id);

    if (!validateDatabaseUrl()) {
      return res.status(500).json({ 
        error: "DATABASE_URL is not configured", 
        connectionInfo: getConnectionInfo() 
      });
    }

    // Try ORM first
    try {
      const taskModule = await import('../models/Task');
      if (taskModule && typeof taskModule.ensureInitialized === 'function') {
        await taskModule.ensureInitialized();
      }

      const TaskModel = taskModule.default;
      const task = await TaskModel.findOne({
        where: { id: taskId, userId },
      });

      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }

      return res.json({ task });
    } catch (ormErr) {
      // Fallback to raw MySQL query
      try {
        const { username, password, host, port, database } = parseDatabaseUrl();
        const pool = mysql.createPool({ 
          host, port, user: username, password, database, 
          waitForConnections: true, connectionLimit: 5 
        });
        
        const [rows] = await pool.execute(
          'SELECT * FROM `Task` WHERE id = ? AND userId = ?',
          [taskId, userId]
        );
        
        await pool.end();
        const tasks = Array.isArray(rows) ? rows : [];
        
        if (tasks.length === 0) {
          return res.status(404).json({ error: 'Task not found' });
        }

        return res.json({ task: tasks[0] });
      } catch (mysqlErr) {
        return res.status(500).json({ error: 'Failed to fetch task' });
      }
    }

  } catch (error) {
    // console.error('Error fetching task:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/tasks/:id - Update a specific task
router.put('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const taskId = parseInt(req.params.id);
    const validatedData = taskSchema.parse(req.body);

    if (!validateDatabaseUrl()) {
      return res.status(500).json({ 
        error: "DATABASE_URL is not configured", 
        connectionInfo: getConnectionInfo() 
      });
    }

    // Try ORM first
    try {
      const taskModule = await import('../models/Task');
      if (taskModule && typeof taskModule.ensureInitialized === 'function') {
        await taskModule.ensureInitialized();
      }

      const TaskModel = taskModule.default;
      const [updatedRows] = await TaskModel.update(
        {
          title: validatedData.title,
          description: validatedData.description,
          completed: validatedData.completed,
          status: validatedData.status,
          dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null
        },
        { 
          where: { id: taskId, userId }
        }
      );

      if (updatedRows === 0) {
        return res.status(404).json({ error: 'Task not found' });
      }

      const updatedTask = await TaskModel.findOne({ where: { id: taskId, userId } });
      return res.json({ task: updatedTask });
    } catch (ormErr) {
      // Fallback to raw MySQL query
      try {
        const { username, password, host, port, database } = parseDatabaseUrl();
        const pool = mysql.createPool({ 
          host, port, user: username, password, database, 
          waitForConnections: true, connectionLimit: 5 
        });
        
        const [result] = await pool.execute<ResultSetHeader>(
          'UPDATE `Task` SET title = ?, description = ?, completed = ?, status = ?, dueDate = ?, updatedAt = NOW() WHERE id = ? AND userId = ?',
          [validatedData.title, validatedData.description || null, validatedData.completed || false, validatedData.status || 'pending', validatedData.dueDate || null, taskId, userId]
        );
        
        if (result.affectedRows === 0) {
          await pool.end();
          return res.status(404).json({ error: 'Task not found' });
        }

        const [taskRows] = await pool.execute(
          'SELECT * FROM `Task` WHERE id = ? AND userId = ?',
          [taskId, userId]
        );
        
        await pool.end();
        const tasks = Array.isArray(taskRows) ? taskRows : [];
        return res.json({ task: tasks[0] });
      } catch (mysqlErr) {
        return res.status(500).json({ error: 'Failed to update task' });
      }
    }

  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }

    // console.error('Error updating task:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/tasks/:id - Delete a specific task
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const taskId = parseInt(req.params.id);

    if (!validateDatabaseUrl()) {
      return res.status(500).json({ 
        error: "DATABASE_URL is not configured", 
        connectionInfo: getConnectionInfo() 
      });
    }

    // Try ORM first
    try {
      const taskModule = await import('../models/Task');
      if (taskModule && typeof taskModule.ensureInitialized === 'function') {
        await taskModule.ensureInitialized();
      }

      const TaskModel = taskModule.default;
      const deletedRows = await TaskModel.destroy({
        where: { id: taskId, userId }
      });

      if (deletedRows === 0) {
        return res.status(404).json({ error: 'Task not found' });
      }

      return res.json({ message: 'Task deleted successfully' });
    } catch (ormErr) {
      // Fallback to raw MySQL query
      try {
        const { username, password, host, port, database } = parseDatabaseUrl();
        const pool = mysql.createPool({ 
          host, port, user: username, password, database, 
          waitForConnections: true, connectionLimit: 5 
        });
        
        const [result] = await pool.execute<ResultSetHeader>(
          'DELETE FROM `Task` WHERE id = ? AND userId = ?',
          [taskId, userId]
        );
        
        await pool.end();
        
        if (result.affectedRows === 0) {
          return res.status(404).json({ error: 'Task not found' });
        }

        return res.json({ message: 'Task deleted successfully' });
      } catch (mysqlErr) {
        return res.status(500).json({ error: 'Failed to delete task' });
      }
    }

  } catch (error) {
    // console.error('Error deleting task:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;