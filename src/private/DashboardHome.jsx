import { Navigate } from 'react-router-dom';
import { useRoleQuery } from '../hooks/useRole';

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
 * An account without a GoCar profile is sent to finish signing up.
 */
const DashboardHome = () => {
     const { data: roleData, isSuccess } = useRoleQuery();

     if (!isSuccess) {
          return <div className="flex items-center justify-center w-full h-[600px]"><span className="loading loading-ring w-[100px]"></span></div>;
     }

     if (!roleData) {
          return <Navigate to="/sign-up/complete" replace />;
     }

     return <Navigate to={roleHome[roleData.userrole] || '/'} replace />;
};

export default DashboardHome;
