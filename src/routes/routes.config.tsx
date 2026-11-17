import { GraphExplorer } from '../pages/GraphExplorer';
import { LandingPage } from '../pages/LandingPage';
import { Login } from '../pages/Login';
import { Signup } from '../pages/Signup';
import { OSINTPage } from '../pages/OSINTPage';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { PublicRoute } from '../components/PublicRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';

export const routes = [
    {
        path: '/',
        element: LandingPage,
        title: 'Home'
    },
    {
        path: '/app',
        element: () => (
            <ProtectedRoute>
                <DashboardLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: GraphExplorer
            },
            {
                path: 'osint',
                element: OSINTPage
            }
        ],
        title: 'Graph Explorer'
    },
    {
        path: '/login',
        element: () => (
            <PublicRoute>
                <Login />
            </PublicRoute>
        ),
        title: 'Login'
    },
    {
        path: '/signup',
        element: () => (
            <PublicRoute>
                <Signup />
            </PublicRoute>
        ),
        title: 'Sign Up'
    }
];
