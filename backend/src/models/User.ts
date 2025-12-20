import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { getSequelizeInstance } from "@/lib/db";
import type Task from "./Task";

interface UserAttributes {
  id: number;
  email: string;
  name: string;
  password: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, "id" | "createdAt" | "updatedAt"> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: number;
  public email!: string;
  public name!: string;
  public password!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public tasks?: Task[];
}
// Move init into a function so callers can lazily initialize when needed
function initModel(sequelizeInstance: Sequelize) {
  User.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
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
      tableName: "User",
      timestamps: true,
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
  // Skip init now; provide lazy initializer instead
}

export async function ensureInitialized() {
  if ((User as unknown as { sequelize?: unknown }).sequelize) return;
  try {
    const _sequelize = getSequelizeInstance();
    initModel(_sequelize);
  } catch (err) {
    throw err;
  }
}

export default User;

