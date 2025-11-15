
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const AdminProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
    const location = useLocation();
    const isAdmin = sessionStorage.getItem('isAdmin') === 'true';

    if (!isAdmin) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    return children;
};

export default AdminProtectedRoute;