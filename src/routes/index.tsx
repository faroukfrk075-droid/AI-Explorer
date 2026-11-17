import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { routes } from './routes.config';

const renderRoutes = (routes: any[]) => {
    return routes.map((route) => {
        const Component = route.element;
        return (
            <Route
                key={route.path || 'index'}
                path={route.path}
                index={route.index}
                element={<Component />}
            >
                {route.children && renderRoutes(route.children)}
            </Route>
        );
    });
};

export const AppRouter = () => {
    return (
        <BrowserRouter>
            <Routes>
                {renderRoutes(routes)}
            </Routes>
        </BrowserRouter>
    );
};
