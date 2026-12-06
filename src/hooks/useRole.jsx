import useAxiosPublic from './useAxiosPublic';
import { useQuery } from '@tanstack/react-query';
import useAuth from './useAuth';

/**
 * The signed-in user's role query. `data` is the role row
 * ({ user_id, name, userrole, photo }), or null once the lookup has finished
 * and the account has no GoCar profile yet (sign-up was not completed).
 */
export const useRoleQuery = () => {

  const { user, status } = useAuth();
  const axiosPublic = useAxiosPublic();

  return useQuery({
    queryKey: [user?.email, 'userInfo'],
    enabled: !status && !!user?.email,
    queryFn: async () => {
      const { data } = await axiosPublic.get(`userRoute/getUserRole/${user?.email}`);
      return data[0] ?? null;
    }
  });
};

const useRole = () => useRoleQuery().data;

export default useRole;
