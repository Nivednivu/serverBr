const Project = require('../models/Project');

// @desc    Create project
// @route   POST /api/projects
const createProject = async (req, res) => {
    try {
        const { title, description } = req.body;

        const project = await Project.create({
            title,
            description,
            owner: req.user._id
        });

        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all projects for user
// @route   GET /api/projects
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({ owner: req.user._id }).sort('-createdAt');
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single project
// @route   GET /api/projects/:id
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findOne({ 
            _id: req.params.id, 
            owner: req.user._id 
        });

        if (project) {
            res.json(project);
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
const updateProject = async (req, res) => {
    try {
        const { title, description } = req.body;

        const project = await Project.findOne({ 
            _id: req.params.id, 
            owner: req.user._id 
        });

        if (project) {
            project.title = title || project.title;
            project.description = description || project.description;

            const updatedProject = await project.save();
            res.json(updatedProject);
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findOne({ 
            _id: req.params.id, 
            owner: req.user._id 
        });

        if (project) {
            await project.deleteOne();
            res.json({ message: 'Project removed' });
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { 
    createProject, 
    getProjects, 
    getProjectById, 
    updateProject, 
    deleteProject 
};