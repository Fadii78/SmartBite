
const User = require('../models/User');

const createAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'SmartBite Administrator';

  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required.');
  }

  const email = adminEmail.toLowerCase().trim();

  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    if (existingAdmin.role !== 'admin') {
      existingAdmin.role = 'admin';
      await existingAdmin.save();
      console.log('Existing account promoted to admin.');
    } else {
      console.log('Admin account already exists.');
    }
    return;
  }

  await User.create({
    fullName: adminName,
    email,
    password: adminPassword,
    role: 'admin',
  });

  console.log('Admin account created successfully!');
};

module.exports = createAdmin;
