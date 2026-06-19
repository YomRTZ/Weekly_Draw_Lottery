import AuthRepository from '../repository/auth.repository';

class AuthService {
    constructor() {
        this.storage = {
            getToken: () => localStorage.getItem('authToken'),
            setToken: (token) => localStorage.setItem('authToken', token),
            removeToken: () => localStorage.removeItem('authToken'),
            getUser: () => {
                const user = localStorage.getItem('user');
                return user ? JSON.parse(user) : null;
            },
            setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
            removeUser: () => localStorage.removeItem('user'),
        };
    }

    /**
     * Send OTP
     */
    async sendOtp(email) {
        try {
            const response = await AuthRepository.sendOtp(email);
            if (response.success) {
                return {
                    success: true,
                    message: response.message,
                    expiresIn: response.expiresIn,
                };
            }
            throw new Error(response.message);
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Failed to send OTP',
            };
        }
    }

    /**
     * Verify OTP and login/register
     */
    async verifyOtp(email, otp) {
        try {
            const response = await AuthRepository.verifyOtp(email, otp);
            if (response.success) {
                // Store token and user
                this.storage.setToken(response.token);
                this.storage.setUser(response.user);
                
                return {
                    success: true,
                    message: response.message,
                    user: response.user,
                    token: response.token,
                };
            }
            throw new Error(response.message);
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Failed to verify OTP',
            };
        }
    }

    /**
     * Resend OTP
     */
    async resendOtp(email) {
        try {
            const response = await AuthRepository.resendOtp(email);
            if (response.success) {
                return {
                    success: true,
                    message: response.message,
                    expiresIn: response.expiresIn,
                };
            }
            throw new Error(response.message);
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Failed to resend OTP',
            };
        }
    }

    /**
     * Logout user
     */
    async logout() {
        try {
            // Call logout API to invalidate token
            await AuthRepository.logout();
        } catch (error) {
            console.error('Logout API error:', error);
        } finally {
            // Always clear local storage
            this.storage.removeToken();
            this.storage.removeUser();
        }
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        const token = this.storage.getToken();
        return !!token;
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        return this.storage.getUser();
    }

    /**
     * Refresh token
     */
    async refreshToken() {
        try {
            const response = await AuthRepository.refreshToken();
            if (response.success) {
                this.storage.setToken(response.token);
                return {
                    success: true,
                    token: response.token,
                    expiresIn: response.expiresIn,
                };
            }
            throw new Error(response.message);
        } catch (error) {
            // If refresh fails, logout
            await this.logout();
            return {
                success: false,
                message: error.message || 'Session expired. Please login again.',
            };
        }
    }

    /**
     * Get user profile
     */
    async getProfile() {
        try {
            const response = await AuthRepository.getProfile();
            if (response.success) {
                this.storage.setUser(response.user);
                return {
                    success: true,
                    user: response.user,
                };
            }
            throw new Error(response.message);
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Failed to get profile',
            };
        }
    }

    /**
     * Update user profile
     */
    async updateProfile(userData) {
        try {
            const response = await AuthRepository.updateProfile(userData);
            if (response.success) {
                this.storage.setUser(response.user);
                return {
                    success: true,
                    user: response.user,
                    message: response.message,
                };
            }
            throw new Error(response.message);
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Failed to update profile',
            };
        }
    }
}

export default new AuthService();