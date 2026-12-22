
const db = require('../config/db');

// GET - Fetch all tasks
const getAllTasks = (req, res) => {
    const query = 'SELECT * FROM tasks';

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error',
                error: err.message
            });
        }

        res.status(200).json({
            success: true,
            tasks: results
        });
    });
};


// GET - Fetch task by ID
const getTaskById = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid task ID'
        });
    }

    const query = 'SELECT * FROM tasks WHERE id = ?';

    db.query(query, [id], (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error',
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        res.status(200).json({
            success: true,
            task: results[0]
        });
    });
};


// POST - Create a new task
const createTask = (req, res) => {
    const { title } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Task title is required'
        });
    }

    const query = 'INSERT INTO tasks (title) VALUES (?)';

    db.query(query, [title.trim()], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error',
                error: err.message
            });
        }

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            task: {
                id: result.insertId,
                title: title.trim(),
                completed: false
            }
        });
    });
};


// PUT - Update entire task
const updateTask = (req, res) => {
    const id = Number(req.params.id);
    const { title, completed } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid task ID'
        });
    }

    if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Task title is required'
        });
    }

    if (
        completed !== undefined &&
        typeof completed !== 'boolean'
    ) {
        return res.status(400).json({
            success: false,
            message: 'Completed must be true or false'
        });
    }

    // Check whether the task exists
    db.query(
        'SELECT id FROM tasks WHERE id = ?',
        [id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error',
                    error: err.message
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Task not found'
                });
            }

            const query = `
                UPDATE tasks
                SET title = ?, completed = ?
                WHERE id = ?
            `;

            db.query(
                query,
                [title.trim(), completed ?? false, id],
                (err) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: 'Database error',
                            error: err.message
                        });
                    }

                    res.status(200).json({
                        success: true,
                        message: 'Task updated successfully'
                    });
                }
            );
        }
    );
};


// PATCH - Update task completion status
const updateTaskStatus = (req, res) => {
    const id = Number(req.params.id);
    const { completed } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid task ID'
        });
    }

    if (typeof completed !== 'boolean') {
        return res.status(400).json({
            success: false,
            message: 'Completed must be true or false'
        });
    }

    // Check whether task exists
    db.query(
        'SELECT id FROM tasks WHERE id = ?',
        [id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error',
                    error: err.message
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Task not found'
                });
            }

            const query = `
                UPDATE tasks
                SET completed = ?
                WHERE id = ?
            `;

            db.query(query, [completed, id], (err) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Database error',
                        error: err.message
                    });
                }

                res.status(200).json({
                    success: true,
                    message: 'Task status updated successfully'
                });
            });
        }
    );
};


// DELETE - Delete a task
const deleteTask = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid task ID'
        });
    }

    const query = 'DELETE FROM tasks WHERE id = ?';

    db.query(query, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error',
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully'
        });
    });
};


// Export all functions
module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask
};
