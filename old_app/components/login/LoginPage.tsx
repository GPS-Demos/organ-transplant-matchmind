import React, { useState } from 'react';
import { UserRole } from '../../types';

interface LoginPageProps {
    onLogin: (role: UserRole) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

    const roles: { value: UserRole; label: string; description: string; icon: string }[] = [
        {
            value: 'admin',
            label: 'Administrator',
            description: 'Full system access and oversight',
            icon: '⚙️'
        },
        {
            value: 'opo',
            label: 'OPO Coordinator',
            description: 'Manage donor cases and generate reports',
            icon: '🏥'
        },
        {
            value: 'transplant_center',
            label: 'Transplant Center',
            description: 'Review donors and manage recipients',
            icon: '🫀'
        },
        {
            value: 'consulting_doctor',
            label: 'Consulting Doctor',
            description: 'Provide expert consultation on cases',
            icon: '👨‍⚕️'
        }
    ];

    const handleLogin = () => {
        if (selectedRole) {
            onLogin(selectedRole);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-2xl p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">MatchMind</h1>
                    <p className="text-gray-600">Organ Transplant Decision Support System</p>
                    <div className="mt-3 p-3 bg-amber-50 border border-amber-300 rounded-md text-xs text-amber-800">
                        <strong>Demo Simulation:</strong> Client-side role selection is enabled for testing. Production deployments must authenticate via secure backend SSO/OAuth2.
                    </div>
                </div>

                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">Select Your Role</h2>
                    <div className="space-y-3">
                        {roles.map((role) => (
                            <label
                                key={role.value}
                                className={`block cursor-pointer rounded-lg border-2 p-4 transition-all hover:border-blue-400 ${
                                    selectedRole === role.value
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="role"
                                    value={role.value}
                                    checked={selectedRole === role.value}
                                    onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                                    className="sr-only"
                                />
                                <div className="flex items-center">
                                    <span className="text-2xl mr-3">{role.icon}</span>
                                    <div>
                                        <div className="font-medium text-gray-800">{role.label}</div>
                                        <div className="text-sm text-gray-600">{role.description}</div>
                                    </div>
                                </div>
                            </label>
                        ))}
                    </div>
                </div>

                <button
                    onClick={handleLogin}
                    disabled={!selectedRole}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                    Continue
                </button>

                <div className="mt-6 text-center text-sm text-gray-500">
                    <p>Demo Mode - No authentication required</p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
