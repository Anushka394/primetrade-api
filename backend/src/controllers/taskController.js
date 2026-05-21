const pool = require('../config/db');

/**
 * GET /api/v1/tasks
 * Users see their own tasks; admins see all.
 */
const getTasks = async (req, res, next) => {
  try {
    let rows;
    if (req.user.role === 'admin') {
      [rows] = await pool.query(
        `SELECT t.*, u.name AS owner_name, u.email AS owner_email
         FROM tasks t JOIN users u ON t.user_id = u.id
         ORDER BY t.created_at DESC`
      );
    } else {
      [rows] = await pool.query(
        'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
        [req.user.id]
      );
    }
    res.json({ success: true, count: rows.length, tasks: rows });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/tasks/:id
 */
const getTask = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    const task = rows[0];
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({ success: true, task });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO tasks (title, description, status, user_id) VALUES (?, ?, ?, ?)',
      [title.trim(), description?.trim() || null, status || 'pending', req.user.id]
    );
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, task: rows[0] });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/v1/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    const task = existing[0];
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { title, description, status } = req.body;
    await pool.query(
      `UPDATE tasks
       SET title       = COALESCE(?, title),
           description = COALESCE(?, description),
           status      = COALESCE(?, status)
       WHERE id = ?`,
      [title?.trim() || null, description?.trim() || null, status || null, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ success: true, task: rows[0] });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/v1/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    const task = existing[0];
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    await pool.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
