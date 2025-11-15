
import React, { useState, createContext, useContext, useMemo, useCallback } from 'react';
import type { User, AuthContextType } from '../types';
import { UserRole } from '../types';

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);

    const login = useCallback((identifier: string, role: UserRole) => {
        const mockUser: User = {
            id: crypto.randomUUID(),
            identifier, // Can be email or phone
            role,
        };
        setUser(mockUser);
    }, []);

    const logout = useCallback(() => {
        setUser(null);
    }, []);

    const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
