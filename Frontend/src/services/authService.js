// Backend API URL import kar rahe hain
import { API_BASE_URL } from './apiConfig';

// Common function jo backend ko POST request bhejta hai
const request = async (endpoint, data) => {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST', // Data send karne ke liye POST request
        headers: {
            'Content-Type': 'application/json', // JSON format mein data bhejna
        },
        body: JSON.stringify(data), // JavaScript object ko JSON string mein convert karna
    });

    // Backend ke response ko JSON format mein read karna
    const result = await response.json();

    // Agar response successful nahi hai, toh error throw karna
    if (!response.ok) {
        throw new Error(result.message || 'Something went wrong');
    }

    // Successful response return karna
    return result;
};

// Login function: email aur password backend ko bhejta hai
export const login = async ({ email, password }) => {
    return request('/api/auth/login', {
        email,
        password,
    });
};

// Signup function: user ki details backend ko bhejta hai
export const register = async ({ fullName, name, email, password }) => {
    return request('/api/auth/signup', {
        name: name || fullName, // Backend name expect karta hai
        email,
        password,
    });
};

// Logout function: browser mein saved authentication tokens clear karta hai
export const logout = async () => {
    localStorage.removeItem('moneymap_auth_token');
    sessionStorage.removeItem('moneymap_auth_token');
    localStorage.removeItem('moneymap_user');

    return true; // Logout operation complete hone ka result
};

// Saare authentication functions ko ek object mein export karna
export default {
    login,
    register,
    logout,
};