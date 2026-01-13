import winston from 'winston';
import path from 'path';
import fs from 'fs';

const { combine, timestamp, printf, colorize } = winston.format;

const isProduction = process.env.NODE_ENV === 'production';
const logDir = 'logs';


if (isProduction && !fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}


const logFormat = printf(({ level, message, timestamp, ...meta }) => {
    const metaString =
        Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';

    return `${timestamp} [${level}]: ${message}${metaString}`;
});


const transports: winston.transport[] = [];

if (isProduction) {
    transports.push(
        new winston.transports.File({
            filename: path.join(logDir, 'error.log'),
            level: 'error'
        }),
        new winston.transports.File({
            filename: path.join(logDir, 'combined.log')
        })
    );
} else {
    transports.push(
        new winston.transports.Console({
            format: combine(colorize(), logFormat)
        })
    );
}


export const logger = winston.createLogger({
    level: isProduction ? 'info' : 'debug',
    format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        logFormat
    ),
    transports
});
