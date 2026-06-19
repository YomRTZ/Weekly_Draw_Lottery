import { Outlet } from 'react-router-dom';
import UserHeader from './UserHeader';

const UserLayout = () => {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <UserHeader />
      <main className="pt-16">
        <Outlet />
      </main>
    </div>
  );
};

export default UserLayout;
