const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

dotenv.config({ path: './.env' });

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        
        const adminExists = await User.findOne({ email: 'admin@ams.com' });
        if (adminExists) {
            console.log('Admin already exists');
            process.exit(0);
        }

        // We bypass Mongoose save middleware by passing hashed password directly 
        // if we use User.create, but wait, the middleware is on 'save'. 
        // Wait, User.create triggers 'save' middleware. So I shouldn't hash it manually here.
        await User.create({
            name: 'Super Admin',
            email: 'admin@ams.com',
            password: 'password', // Will be hashed by pre-save middleware
            role: 'SUPER_ADMIN'
        });

        console.log('Super Admin Seeded Successfully: admin@ams.com / password');
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedAdmin();
