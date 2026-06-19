
import { createBrowserRouter} from 'react-router-dom';
import AdminRoutes from './AdminRoutes';
import UserRoutes from './UserRoutes';
import OTPLogin from '../components/auth/OTPLogin';
import Unauthorized from '../pages/Unauthorized';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <OTPLogin />
  },
  {
    path: '/otp-login',
    element: <OTPLogin />
  },
  {
    path: '/unauthorized',
    element: <Unauthorized />
  },
  {
    path: '/admin/*',
    element: <AdminRoutes />
  },
  {
    path: '/*',
    element: <UserRoutes />
  }
]);

export default router;