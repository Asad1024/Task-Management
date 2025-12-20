import sequelize from '../lib/db';
import User from '../models/User';
import Task from '../models/Task';

async function clearDatabase() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Delete all tasks first (because of foreign key constraints)
    await Task.destroy({ where: {}, truncate: true });
    console.log('✅ All tasks deleted');

    // Delete all users
    await User.destroy({ where: {}, truncate: true });
    console.log('✅ All users deleted');

    console.log('🎉 Database cleared successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    process.exit(1);
  }
}

clearDatabase();
