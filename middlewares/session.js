// middlewares/session.js
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const database = require('../configs/database');

const options = {
    host: process.env.DB_HOST,
    port: 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    clearExpired: true,
    expiration: 86400000, // 24h
};

const sessionStore = new MySQLStore(options);

module.exports = session({
    name: 'angomap.sid',
    secret: process.env.SESSION_SECRET || 'super-secret-key-change-this',
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
        secure: process.env.NODE_ENV === 'production', // true apenas em HTTPS
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 // 24h
    }
});