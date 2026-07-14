import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let isFallbackMode = false;

// Helper to generate a simple UUID-like string
const generateId = () => Math.random().toString(36).substring(2, 9) + Date.now().toString(36);

class JsonDB {
  static getFilePath(collection) {
    return path.join(DATA_DIR, `${collection}.json`);
  }

  static read(collection) {
    const filePath = this.getFilePath(collection);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([], null, 2));
      return [];
    }
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch (e) {
      console.error(`Error reading ${collection}.json, resetting to empty array`, e);
      return [];
    }
  }

  static write(collection, data) {
    const filePath = this.getFilePath(collection);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }

  static find(collection, query = {}) {
    const data = this.read(collection);
    return data.filter(item => {
      for (const key in query) {
        // Query can be direct values or nested checks
        if (query[key] !== undefined && item[key] !== query[key]) {
          // Soft check for ID comparison
          if (key === '_id' && (item._id === query._id || item.id === query._id)) {
            continue;
          }
          return false;
        }
      }
      return true;
    });
  }

  static findOne(collection, query = {}) {
    const results = this.find(collection, query);
    return results.length > 0 ? results[0] : null;
  }

  static findById(collection, id) {
    return this.findOne(collection, { _id: id });
  }

  static create(collection, doc) {
    const data = this.read(collection);
    const newDoc = {
      _id: generateId(),
      ...doc,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    data.push(newDoc);
    this.write(collection, data);
    return newDoc;
  }

  static findByIdAndUpdate(collection, id, update, options = {}) {
    const data = this.read(collection);
    const index = data.findIndex(item => item._id === id);
    if (index === -1) return null;
    
    // Support update operators like $set or direct update
    const newFields = update.$set || update;
    data[index] = {
      ...data[index],
      ...newFields,
      updatedAt: new Date().toISOString()
    };
    this.write(collection, data);
    return data[index];
  }

  static findByIdAndDelete(collection, id) {
    const data = this.read(collection);
    const index = data.findIndex(item => item._id === id);
    if (index === -1) return null;
    const deleted = data.splice(index, 1);
    this.write(collection, data);
    return deleted[0];
  }

  static countDocuments(collection, query = {}) {
    return this.find(collection, query).length;
  }
}

export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.warn('\x1b[33m%s\x1b[0m', '⚠️ No MONGODB_URI found in environment variables. Falling back to local JSON database storage.');
    isFallbackMode = true;
    return;
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log('\x1b[32m%s\x1b[0m', '⚡ MongoDB Connected successfully.');
  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', `⚠️ MongoDB connection failed: ${error.message}`);
    console.warn('\x1b[33m%s\x1b[0m', '🔄 Falling back to local JSON database storage.');
    isFallbackMode = true;
  }
};

// Create a wrapper class that behaves like a model but routes queries based on isFallbackMode
export class DynamicModel {
  constructor(name, schemaDefinition) {
    this.name = name;
    this.schemaDefinition = schemaDefinition;
    
    // Mongoose schema and model will be compiled lazily
    this._mongooseModel = null;
  }

  get mongooseModel() {
    if (!this._mongooseModel && !isFallbackMode) {
      try {
        const schema = new mongoose.Schema(this.schemaDefinition, { timestamps: true });
        this._mongooseModel = mongoose.model(this.name, schema);
      } catch (err) {
        // If already compiled
        this._mongooseModel = mongoose.model(this.name);
      }
    }
    return this._mongooseModel;
  }

  async find(query = {}) {
    if (isFallbackMode) {
      return JsonDB.find(this.name, query);
    }
    return this.mongooseModel.find(query);
  }

  async findOne(query = {}) {
    if (isFallbackMode) {
      return JsonDB.findOne(this.name, query);
    }
    return this.mongooseModel.findOne(query);
  }

  async findById(id) {
    if (isFallbackMode) {
      return JsonDB.findById(this.name, id);
    }
    return this.mongooseModel.findById(id);
  }

  async create(doc) {
    if (isFallbackMode) {
      return JsonDB.create(this.name, doc);
    }
    return this.mongooseModel.create(doc);
  }

  async findByIdAndUpdate(id, update, options = { new: true }) {
    if (isFallbackMode) {
      return JsonDB.findByIdAndUpdate(this.name, id, update, options);
    }
    return this.mongooseModel.findByIdAndUpdate(id, update, options);
  }

  async findByIdAndDelete(id) {
    if (isFallbackMode) {
      return JsonDB.findByIdAndDelete(this.name, id);
    }
    return this.mongooseModel.findByIdAndDelete(id);
  }

  async countDocuments(query = {}) {
    if (isFallbackMode) {
      return JsonDB.countDocuments(this.name, query);
    }
    return this.mongooseModel.countDocuments(query);
  }
}

export const isFallback = () => isFallbackMode;
