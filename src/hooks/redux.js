import { useDispatch, useSelector } from 'react-redux';

// Typed hooks for better TypeScript support and convenience
export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;

// Custom hooks for specific slices
export const useAuth = () => {
  return useAppSelector((state) => state.auth);
};

export const useProducts = () => {
  return useAppSelector((state) => state.products);
};

export const useCart = () => {
  return useAppSelector((state) => state.cart);
};

export const useUser = () => {
  return useAppSelector((state) => state.user);
};