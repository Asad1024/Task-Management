import User from "./User";
import Task from "./Task";
import { getSequelizeInstance } from "@/lib/db";

try {
	// Only set up associations if a Sequelize instance is available
	getSequelizeInstance();

	User.hasMany(Task, { foreignKey: "userId", as: "tasks", onDelete: "CASCADE" });
	Task.belongsTo(User, { foreignKey: "userId", as: "user" });
} catch (err) {
	// Skip associations when DB is not configured yet.
}

export { User, Task };


