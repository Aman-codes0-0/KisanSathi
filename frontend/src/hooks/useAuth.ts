import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { sendOtp, verifyOtp, onboardUser, getMe, OnboardData } from '../services/authService';
import toast from 'react-hot-toast';

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const { setToken, setUser, logout: storeLogout, isLoggedIn, user } = useAuthStore();
  const navigate = useNavigate();

  const sendOtpAction = useCallback(async (mobile: string) => {
    setIsLoading(true);
    try {
      await sendOtp(mobile);
      setStep('otp');
      toast.success('OTP भेज दिया गया!');
    } catch {
      // error handled by api interceptor
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOtpAction = useCallback(
    async (mobile: string, otp: string) => {
      setIsLoading(true);
      try {
        const response = await verifyOtp(mobile, otp);
        setToken(response.access_token);
        if (response.user) setUser(response.user);
        if (response.is_new_user) {
          navigate('/onboarding');
        } else {
          navigate('/home');
        }
      } catch {
        // error handled by api interceptor
      } finally {
        setIsLoading(false);
      }
    },
    [navigate, setToken, setUser]
  );

  const onboardAction = useCallback(
    async (data: OnboardData) => {
      setIsLoading(true);
      try {
        const res = await onboardUser(data);
        setUser(res.user);
        navigate('/home');
      } catch {
        // error handled by api interceptor
      } finally {
        setIsLoading(false);
      }
    },
    [navigate, setUser]
  );

  const loadUser = useCallback(async () => {
    if (!isLoggedIn) return;
    setIsLoading(true);
    try {
      const userData = await getMe();
      setUser(userData);
    } catch {
      // error handled by api interceptor
    } finally {
      setIsLoading(false);
    }
  }, [isLoggedIn, setUser]);

  const logout = useCallback(() => {
    storeLogout();
    navigate('/login');
  }, [navigate, storeLogout]);

  return {
    user,
    isLoggedIn,
    isLoading,
    step,
    setStep,
    sendOtpAction,
    verifyOtpAction,
    onboardAction,
    loadUser,
    logout,
  };
};
