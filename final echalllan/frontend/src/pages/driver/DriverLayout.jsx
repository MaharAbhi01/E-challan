import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';

export default function DriverLayout() {
	const items = [
		{ to: '/driver', label: 'My Vehicles' },
		{ to: '/driver/violations', label: 'My Violations' },
		{ to: '/driver/payments', label: 'Payment History' }
	];
	return (
		<div className="flex min-h-screen bg-base-100">
			<Sidebar items={items}/>
			<main className="flex-1 p-6">
				<Outlet />
			</main>
		</div>
	);
}