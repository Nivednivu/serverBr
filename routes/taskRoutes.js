const express = require('express');
const router = express.Router();
const { 
    createTask, 
    getTasks, 
    getTasksByProject, 
    updateTask, 
    deleteTask,
    getTaskStats 
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
    .post(createTask)
    .get(getTasks);

router.get('/stats', getTaskStats);
router.get('/project/:projectId', getTasksByProject);

router.route('/:id')
    .put(updateTask)
    .delete(deleteTask);

module.exports = router; 