import PropTypes from 'prop-types';
import { Navigate } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import { useRoleQuery } from '../hooks/useRole';

const RoleRoute = ({ allowedRoles, children }) => {
     const { data: roleData, isSuccess } = useRoleQuery();
     const currentRole = roleData?.userrole;

     if (!isSuccess) {
          return <div className="flex items-center justify-center w-full h-[600px]"><span className="loading loading-ring w-[100px]"></span></div>;
     }

     // Signed in, but sign-up was never finished
     if (!currentRole) {
          return <Navigate to="/sign-up/complete" replace />;
     }

     if (!allowedRoles.includes(currentRole)) {
          return <Navigate to="/dashboard" replace />;
     }

     return <PrivateRoute>{children}</PrivateRoute>;
};

RoleRoute.propTypes = {
     allowedRoles: PropTypes.arrayOf(PropTypes.string).isRequired,
     children: PropTypes.node.isRequired
};

export default RoleRoute;
