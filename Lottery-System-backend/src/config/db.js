import mongoose from "mongoose";
import { logger } from "../middleware/logger.middleware.js";

export const connectDB = async () => {
    try {
        const isProduction = process.env.NODE_ENV === 'production';
        
        // Build the connection string with retryWrites=false
        const mongoUriFromEnv = process.env.MONGO_URI;
        if (!mongoUriFromEnv) {
            const msg = 'MongoDB connection failed: MONGO_URI environment variable is missing.';
            console.error(msg);
            logger.error(msg);
            throw new Error(msg);
        }

        let mongoUri = mongoUriFromEnv;

        // Add retryWrites=false if not present
        if (!mongoUri.includes('retryWrites')) {
            const separator = mongoUri.includes('?') ? '&' : '?';
            mongoUri = `${mongoUri}${separator}retryWrites=false`;
        }


        const options = {
            maxPoolSize: 10,
            minPoolSize: 2,
            socketTimeoutMS: 45000,
            serverSelectionTimeoutMS: 5000,
            heartbeatFrequencyMS: 10000,
            family: 4,
            retryWrites: false, 
            retryReads: false   
        };

        if (isProduction) {
            options.ssl = true;
            options.tls = true;
            options.authSource = 'admin';
        }

        await mongoose.connect(mongoUri, options);
        
        console.log(' MongoDB Connected Successfully');
        console.log(`MongoDB URI: ${mongoUri.replace(/\/\/[^@]+@/, '//****:****@')}`);
        logger.info('MongoDB Connected Successfully');

        mongoose.connection.on('error', (error) => {
            console.error('MongoDB Connection Error:', error);
            logger.error('MongoDB Connection Error:', {
                error: error.message,
                stack: error.stack
            });
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('MongoDB Disconnected');
            logger.warn('MongoDB Disconnected');
        });

        mongoose.connection.on('reconnected', () => {
            console.log('MongoDB Reconnected');
            logger.info('MongoDB Reconnected');
        });

        return mongoose.connection;

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        logger.error('MongoDB Connection Failed:', {
            error: error.message,
            stack: error.stack
        });
        
        setTimeout(async () => {
            console.log('Retrying MongoDB connection...');
            await connectDB();
        }, 5000);
        
        if (process.env.NODE_ENV !== 'production') {
            process.exit(1);
        }
    }
};

export default connectDB;

