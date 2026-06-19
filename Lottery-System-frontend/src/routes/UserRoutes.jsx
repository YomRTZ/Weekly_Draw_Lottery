
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import UserLayout from '../components/user/layout/UserLayout';
import UserHome from '../pages/user/UserHome';
import BuyTicketsPage from '../pages/user/BuyTicketsPage';
import MyTicketsPage from '../pages/user/MyTicketsPage';
import DrawResultsPage from '../pages/user/DrawResultsPage';
import ProfilePage from '../pages/user/ProfilePage';
import PaymentSuccessPage from '../pages/user/PaymentSuccessPage';

const UserRoutes = () => {

  return (
    <Routes>
      <Route element={<UserLayout />}>
        <Route index element={<UserHome />} />
        <Route path="buy-tickets" element={<BuyTicketsPage />} />
        <Route path="draw-results" element={<DrawResultsPage />} />

        <Route element={<ProtectedRoute />}>

          <Route path="my-tickets" element={<MyTicketsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="payment/success" element={<PaymentSuccessPage />} />
        </Route>

      </Route>
    </Routes>
  );
};

export default UserRoutes;