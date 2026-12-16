import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../shared/auth/AuthContext.jsx';
import { router } from './router.jsx';

export function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
