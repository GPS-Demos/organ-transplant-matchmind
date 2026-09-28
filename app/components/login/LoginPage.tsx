import React, { useState } from 'react';
import { UserRole } from '../../types';

interface LoginPageProps {
    onLoginSuccess: (role: UserRole) => void;
}

const ROLES: { id: UserRole, label: string }[] = [
    { id: 'admin', label: 'Administrator (Demo Mode)' },
    { id: 'opo', label: 'OPO Coordinator' },
    { id: 'transplant_center', label: 'Transplant Coordinator' },
    { id: 'consulting_doctor', label: 'Consulting Physician' },
];

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState<UserRole>('admin');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // Simulate login for demo purposes
        onLoginSuccess(selectedRole);
    };

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen flex items-center justify-center font-sans">
            <div className="w-full max-w-sm p-8 space-y-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="text-center">
                    <h1 className="text-4xl font-bold">
                        <span className="text-orange-600">Match</span><span className="text-teal-500">Mind</span>
                    </h1>
                    <p className="mt-2 text-gray-500 dark:text-gray-400">Organ Donor Matching Intelligence</p>
                    <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-600 rounded-md text-xs text-amber-800 dark:text-amber-200">
                        <strong>Demo Simulation:</strong> Client-side role selection is enabled for testing. Production deployments must authenticate via secure backend SSO/OAuth2.
                    </div>
                </div>
                
                <form className="mt-8 space-y-6" onSubmit={handleLogin}>
                     <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Login As</label>
                        <fieldset className="mt-2">
                            <legend className="sr-only">Login role</legend>
                            <div className="space-y-2">
                                {ROLES.map((role) => (
                                    <div key={role.id} className="flex items-center">
                                        <input
                                            id={role.id}
                                            name="role"
                                            type="radio"
                                            value={role.id}
                                            checked={selectedRole === role.id}
                                            onChange={() => setSelectedRole(role.id)}
                                            className="h-4 w-4 text-blue-600 border-gray-300 dark:border-gray-600 dark:bg-gray-700 focus:ring-blue-500 dark:focus:ring-blue-600"
                                        />
                                        <label htmlFor={role.id} className="ml-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            {role.label}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </fieldset>
                    </div>

                    <div className="rounded-md shadow-sm -space-y-px">
                        <div>
                            <label htmlFor="user-id" className="sr-only">User ID</label>
                            <input
                                id="user-id"
                                name="userid"
                                type="text"
                                autoComplete="username"
                                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-gray-100 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 focus:z-10 sm:text-sm"
                                placeholder="User ID (optional for demo)"
                                value={userId}
                                onChange={(e) => setUserId(e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="sr-only">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-gray-100 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 focus:z-10 sm:text-sm"
                                placeholder="Password (optional for demo)"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Sign In
                        </button>
                    </div>
                </form>
                
                <div className="pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-center space-x-4 text-gray-500 dark:text-gray-400">
                        <span className="text-xs font-medium">Powered by</span>
                        <div className="flex items-center space-x-2">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path></svg>
                             <span className="font-semibold text-sm">Google Cloud</span>
                        </div>
                        <div className="flex items-center space-x-2">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-500" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a1 1 0 0 1 .96.72l2.31 6.92h7.28a1 1 0 0 1 .59 1.81l-5.9 4.28 2.31 6.92a1 1 0 0 1-1.55 1.18L12 19.59l-5.9 4.28a1 1 0 0 1-1.55-1.18l2.31-6.92-5.9-4.28a1 1 0 0 1 .59-1.81h7.28L11.04 2.72A1 1 0 0 1 12 2Z"/></svg>
                             <span className="font-semibold text-sm">Gemini</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default LoginPage;
