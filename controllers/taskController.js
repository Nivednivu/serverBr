const Task = require('../models/Task');
const Project = require('../models/Project');

// @desc    Create task
// @route   POST /api/tasks
const createTask = async (req, res) => {
    try {
        const { title, description, priority, dueDate, project } = req.body;

        // Check if project exists and belongs to user
        const projectExists = await Project.findOne({ 
            _id: project, 
            owner: req.user._id 
        });

        if (!projectExists) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const task = await Task.create({
            title,
            description,
            priority,
            dueDate,
            project,
            assignedTo: req.user._id
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all tasks for user
// @route   GET /api/tasks
const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ assignedTo: req.user._id })
            .populate('project', 'title')
            .sort('-createdAt');
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get tasks by project
// @route   GET /api/tasks/project/:projectId
const getTasksByProject = async (req, res) => {
    try {
        // Verify project belongs to user
        const project = await Project.findOne({ 
            _id: req.params.projectId, 
            owner: req.user._id 
        });

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const tasks = await Task.find({ project: req.params.projectId })
            .populate('assignedTo', 'name email')
            .sort('-createdAt');
        
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
const updateTask = async (req, res) => {
    try {
        const { title, description, status, priority, dueDate } = req.body;

        const task = await Task.findOne({ 
            _id: req.params.id, 
            assignedTo: req.user._id 
        });

        if (task) {
            task.title = title || task.title;
            task.description = description || task.description;
            task.status = status || task.status;
            task.priority = priority || task.priority;
            task.dueDate = dueDate || task.dueDate;

            const updatedTask = await task.save();
            res.json(updatedTask);
        } else {
            res.status(404).json({ message: 'Task not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findOne({ 
            _id: req.params.id, 
            assignedTo: req.user._id 
        });

        if (task) {
            await task.deleteOne();
            res.json({ message: 'Task removed' });
        } else {
            res.status(404).json({ message: 'Task not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get task statistics
// @route   GET /api/tasks/stats
const getTaskStats = async (req, res) => {
    try {
        const tasks = await Task.find({ assignedTo: req.user._id });
        
        const stats = {
            total: tasks.length,
            todo: tasks.filter(task => task.status === 'Todo').length,
            inProgress: tasks.filter(task => task.status === 'In Progress').length,
            done: tasks.filter(task => task.status === 'Done').length,
            highPriority: tasks.filter(task => task.priority === 'High').length,
            mediumPriority: tasks.filter(task => task.priority === 'Medium').length,
            lowPriority: tasks.filter(task => task.priority === 'Low').length
        };

        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { 
    createTask, 
    getTasks, 
    getTasksByProject, 
    updateTask, 
    deleteTask,
    getTaskStats 
};