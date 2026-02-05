/**
 * Blaze Campaign Generator - Simple Auth System
 * User authentication and session management
 */

const crypto = require('crypto');
const fs = require('fs').promises;
const path = require('path');

class AuthManager {
    constructor(dataDir = './data') {
        this.dataDir = dataDir;
        this.usersFile = path.join(dataDir, 'users.json');
        this.sessions = new Map(); // In-memory sessions
        this.ensureDataDir();
    }

    async ensureDataDir() {
        try {
            await fs.mkdir(this.dataDir, { recursive: true });
        } catch (error) {
            console.error('Error creating data directory:', error);
        }
    }

    /**
     * Hash password
     */
    hashPassword(password) {
        return crypto.createHash('sha256').update(password).digest('hex');
    }

    /**
     * Generate session token
     */
    generateToken() {
        return crypto.randomBytes(32).toString('hex');
    }

    /**
     * Register new user
     */
    async register(email, password, name) {
        try {
            // Load existing users
            let users = [];
            try {
                const data = await fs.readFile(this.usersFile, 'utf8');
                users = JSON.parse(data);
            } catch {
                // File doesn't exist yet
            }

            // Check if email exists
            if (users.find(u => u.email === email)) {
                return {
                    success: false,
                    error: 'Email already registered'
                };
            }

            // Create user
            const user = {
                id: crypto.randomUUID(),
                email,
                password: this.hashPassword(password),
                name,
                createdAt: new Date().toISOString(),
                apiKeys: {
                    nanoBanana: null,
                    omnisend: null,
                    shopify: null
                }
            };

            users.push(user);
            await fs.writeFile(this.usersFile, JSON.stringify(users, null, 2));

            return {
                success: true,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name
                }
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Login user
     */
    async login(email, password) {
        try {
            // Load users
            let users = [];
            try {
                const data = await fs.readFile(this.usersFile, 'utf8');
                users = JSON.parse(data);
            } catch {
                return {
                    success: false,
                    error: 'Invalid credentials'
                };
            }

            // Find user
            const user = users.find(u => u.email === email);
            if (!user) {
                return {
                    success: false,
                    error: 'Invalid credentials'
                };
            }

            // Check password
            if (user.password !== this.hashPassword(password)) {
                return {
                    success: false,
                    error: 'Invalid credentials'
                };
            }

            // Create session
            const token = this.generateToken();
            this.sessions.set(token, {
                userId: user.id,
                email: user.email,
                createdAt: new Date().toISOString()
            });

            return {
                success: true,
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name
                }
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Validate session token
     */
    validateToken(token) {
        const session = this.sessions.get(token);
        if (!session) {
            return null;
        }

        // Check if session expired (24 hours)
        const created = new Date(session.createdAt);
        const now = new Date();
        const hoursDiff = (now - created) / (1000 * 60 * 60);

        if (hoursDiff > 24) {
            this.sessions.delete(token);
            return null;
        }

        return session;
    }

    /**
     * Logout user
     */
    logout(token) {
        this.sessions.delete(token);
        return { success: true };
    }

    /**
     * Get user by ID
     */
    async getUser(userId) {
        try {
            const data = await fs.readFile(this.usersFile, 'utf8');
            const users = JSON.parse(data);
            const user = users.find(u => u.id === userId);
            
            if (!user) {
                return null;
            }

            // Don't return password
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;

        } catch {
            return null;
        }
    }

    /**
     * Update user API keys
     */
    async updateApiKeys(userId, apiKeys) {
        try {
            const data = await fs.readFile(this.usersFile, 'utf8');
            const users = JSON.parse(data);
            
            const userIndex = users.findIndex(u => u.id === userId);
            if (userIndex === -1) {
                return { success: false, error: 'User not found' };
            }

            users[userIndex].apiKeys = {
                ...users[userIndex].apiKeys,
                ...apiKeys
            };

            await fs.writeFile(this.usersFile, JSON.stringify(users, null, 2));

            return { success: true };

        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    /**
     * Middleware for protecting routes
     */
    middleware() {
        return (req, res, next) => {
            const token = req.headers.authorization?.replace('Bearer ', '');
            
            if (!token) {
                return res.status(401).json({
                    success: false,
                    error: 'Authentication required'
                });
            }

            const session = this.validateToken(token);
            if (!session) {
                return res.status(401).json({
                    success: false,
                    error: 'Invalid or expired token'
                });
            }

            req.userId = session.userId;
            next();
        };
    }
}

// Export
module.exports = AuthManager;
