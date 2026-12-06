import { Navigate } from 'react-router-dom';
import useRole from '../hooks/useRole';

// Each role's dashboard home page
const roleHome = {
     user: '/dashboard/user',
     admin: '/dashboard/admin',
     agency: '/dashboard/agency',
     driver: '/dashboard/driver',
};

/**
 * Rendered at /dashboard itself: sends the signed-in user to their role's
 * dashboard. RoleRoute also redirects here when a page is for another role.
 */
const DashboardHome = () => {
     const roleData = useRole();
     const currentRole = roleData?.userrole;

     if (!currentRole) {
          return <div className="flex items-center justify-center w-full h-[600px]"><span className="loading loading-ring w-[100px]"></span></div>;
     }

     return <Navigate to={roleHome[currentRole] || '/'} replace />;
};

export default DashboardHome;
