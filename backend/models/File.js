const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
    fileNumber: {
        type: String,
        required: true,
        unique: true,
    },
    fileName: {
        type: String,
        required: true,
    },
    movementType: {
        type: String,
        enum: ['incoming', 'outgoing'],
        required: true,
    },
    registeredBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    department: {
        type: String,
        required: true,
    }
}, { timestamps: true });

module.exports = mongoose.model('File', FileSchema);
