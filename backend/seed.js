const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('./models/User');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/file-tracker';

const seedAdmin = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Connected');

        const username = 'admin';
        const password = 'password123';

        let adminUser = await User.findOne({ username });

        if (adminUser) {
            console.log('Admin user already exists');
        } else {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            adminUser = new User({
                username,
                password: hashedPassword,
                role: 'admin',
                department: 'Management'
            });

            await adminUser.save();
            console.log('Admin user seeded (username: admin, password: password123)');
        }

        mongoose.disconnect();
    } catch (err) {
        console.error(err);
        mongoose.disconnect();
    }
};

seedAdmin();
