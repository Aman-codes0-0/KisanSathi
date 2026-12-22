import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { sendOtp, verifyOtp } from '../services/authService';
import { useAuthStore } from '../store/authStore';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      toast.error('कृपया 10 अंकों का मान्य मोबाइल नंबर दर्ज करें।');
      return;
    }

    setIsLoading(true);
    try {
      await sendOtp(mobile);
      toast.success('OTP भेज दिया गया है। (टेस्ट OTP: 123456)');
      setStep('otp');
    } catch (err: any) {
      toast.error('OTP भेजने में समस्या आई। पुनः प्रयास करें।');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) {
      toast.error('कृपया 6 अंकों का OTP दर्ज करें।');
      return;
    }

    setIsLoading(true);
    try {
      const data = await verifyOtp(mobile, otp);
      login(data.user, data.access_token);
      toast.success('लॉग इन सफल!');

      if (data.is_new_user) {
        navigate('/onboarding');
      } else {
        navigate('/home');
      }
    } catch (err: any) {
      toast.error('गलत OTP! कृपया जांचें।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-kisan-mitti flex flex-col justify-between p-6 font-devanagari">
      <div className="w-full max-w-sm mx-auto pt-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-kisan-green rounded-2xl flex items-center justify-center text-2xl shadow-sm">
            🌾
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">
              किसान साथी
            </h2>
            <p className="text-xs text-gray-500 font-medium">
              मंडी भाव और कृषि सलाहकार
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-kisan-sand">
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            {step === 'mobile' ? 'मोबाइल नंबर से लॉग इन करें' : 'OTP दर्ज करें'}
          </h3>
          <p className="text-xs text-gray-500 mb-6">
            {step === 'mobile'
              ? 'आपके नंबर पर एक 6 अंकों का OTP भेजा जाएगा।'
              : `+91 ${mobile} पर भेजा गया कोड डालें:`}
          </p>

          {step === 'mobile' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  मोबाइल नंबर
                </label>
                <div className="flex rounded-xl border-2 border-kisan-sand focus-within:border-kisan-green overflow-hidden">
                  <span className="bg-gray-100 px-3.5 py-3 text-gray-600 font-bold text-base border-r border-kisan-sand flex items-center">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full px-4 py-3 text-lg font-bold outline-none text-gray-900 tracking-wider"
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || mobile.length !== 10}
                className="w-full py-3.5 bg-kisan-green disabled:bg-gray-300 text-white font-bold text-base rounded-xl shadow-md transition-all active:scale-98"
              >
                {isLoading ? 'भेजा जा रहा है...' : 'OTP भेजें'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  6-अंकों का OTP
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full px-4 py-3.5 text-2xl font-bold tracking-[0.5em] text-center rounded-xl border-2 border-kisan-sand focus:border-kisan-green outline-none"
                  autoFocus
                />
                <p className="text-[11px] text-gray-400 mt-1.5 text-center">
                  परीक्षण हेतु 123456 का उपयोग कर सकते हैं।
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length < 4}
                className="w-full py-3.5 bg-kisan-green disabled:bg-gray-300 text-white font-bold text-base rounded-xl shadow-md transition-all active:scale-98"
              >
                {isLoading ? 'सत्यापित हो रहा है...' : 'लॉग इन करें'}
              </button>

              <button
                type="button"
                onClick={() => setStep('mobile')}
                className="w-full text-center text-xs font-bold text-kisan-green hover:underline pt-2"
              >
                मोबाइल नंबर बदलें
              </button>
            </form>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-gray-400 font-devanagari pb-4">
        AKTU Startup Project • किसानों के हित में समर्पित
      </p>
    </div>
  );
};

