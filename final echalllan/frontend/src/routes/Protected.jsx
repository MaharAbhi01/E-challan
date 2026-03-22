import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/auth/AuthContext';

export default function Protected({ children, role }) {
	const { user, loading } = useAuth();
	
	// Show loading spinner while checking authentication
	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
			</div>
		);
	}
	
	if (!user) return <Navigate to={role === 'OFFICER' ? '/login/officer' : '/login/driver'} />;
	if (role && user.role !== role) return <Navigate to="/" />;
	return children;
}