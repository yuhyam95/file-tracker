const express = require('express');
const router = express.Router();
const File = require('../models/File');
const { auth } = require('../middleware/auth');

// GET /api/files (Get all files for a department or all if admin)
router.get('/', auth, async (req, res) => {
    try {
        const query = req.user.role === 'admin' ? {} : { department: req.user.department };
        const files = await File.find(query).populate('registeredBy', 'username role department').sort({ createdAt: -1 });
        res.json(files);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// POST /api/files
router.post('/', auth, async (req, res) => {
    const { fileNumber, fileName, movementType } = req.body;

    try {
        let existingFile = await File.findOne({ fileNumber });
        if (existingFile) {
            return res.status(400).json({ message: 'File with this number already exists' });
        }

        const newFile = new File({
            fileNumber,
            fileName,
            movementType,
            registeredBy: req.user.id,
            department: req.user.department,
        });

        const file = await newFile.save();
        // populate before sending
        await file.populate('registeredBy', 'username role department');

        res.json(file);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// PUT /api/files/:id
router.put('/:id', auth, async (req, res) => {
    const { fileName, movementType } = req.body;

    try {
        let file = await File.findById(req.params.id);
        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }

        // Admins can edit any file, users can edit files in their department
        if (req.user.role !== 'admin' && file.department !== req.user.department) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        file.fileName = fileName || file.fileName;
        file.movementType = movementType || file.movementType;

        await file.save();
        await file.populate('registeredBy', 'username role department');

        res.json(file);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// DELETE /api/files/:id
router.delete('/:id', auth, async (req, res) => {
    try {
        let file = await File.findById(req.params.id);
        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }

        if (req.user.role !== 'admin' && file.department !== req.user.department) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await file.deleteOne();
        res.json({ message: 'File removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
