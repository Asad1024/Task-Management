import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { getSequelizeInstance } from "@/lib/db";
import type User from "./User";

interface TaskAttributes {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  status: "pending" | "in-progress" | "completed";
  dueDate?: Date | null;
  userId: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TaskCreationAttributes extends Optional<TaskAttributes, "id" | "description" | "completed" | "createdAt" | "updatedAt" | "status" | "dueDate"> {}

class Task extends Model<TaskAttributes, TaskCreationAttributes> implements TaskAttributes {
  public id!: number;
  public title!: string;
  public description!: string | null;
  public completed!: boolean;
  public status!: "pending" | "in-progress" | "completed";
  public dueDate!: Date | null;
  public userId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public user?: User;
}
// Move init into a function so we can lazily initialize at runtime if needed
function initModel(sequelizeInstance: Sequelize) {
  Task.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      completed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "pending",
      },
      dueDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "User",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize: sequelizeInstance,
      tableName: "Task",
      timestamps: true,
      indexes: [
        {
          fields: ["userId"],
        },
      ],
    }
  );
}

// Try to initialize immediately if possible
try {
  const _sequelize = getSequelizeInstance();
  if (_sequelize) {
    initModel(_sequelize);
  }
} catch (err) {
  // If DATABASE_URL is not configured, skip initializing now; provide lazy initializer instead
}

export async function ensureInitialized() {
  if ((Task as unknown as { sequelize?: unknown }).sequelize) return;

  try {
    const _sequelize = getSequelizeInstance();
    initModel(_sequelize);
  } catch (err) {
    // propagate error to caller
    throw err;
  }
}

export default Task;

