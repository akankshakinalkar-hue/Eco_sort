import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';

type LoginRoleOption = 'user' | 'admin';

export function AuthPage() {
  const { navigate, loginAsDemoRole, loginWithCredentials, signUpDemo } = useEcoSort();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<LoginRoleOption>('user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [city, setCity] = useState('Greenwood Metro');
  const [error, setError] = useState('');

  const handleRoleChange = (role: LoginRoleOption) => {
    setSelectedRole(role);
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      signUpDemo(name.trim(), trimmedEmail, city.trim(), 'user');
      return;
    }

    loginWithCredentials(trimmedEmail, selectedRole);
  };

  const handleDemoQuickLogin = () => {
    setError('');
    loginAsDemoRole(
      selectedRole,
      selectedRole === 'admin' ? 'admin' : 'dashboard'
    );
  };

  const isAdminLogin = mode === 'login' && selectedRole === 'admin';

  const subtitle =
    mode === 'signup'
      ? 'Create a standard EcoSort member account to track scans, pickups, and EcoRewards.'
      : isAdminLogin
        ? 'Sign in to the EcoSort administrator portal to manage pickups, reports, and centres.'
        : 'Sign in to your EcoSort account for AI waste scanning, doorstep pickups, and rewards.';

  const submitLabel =
    mode === 'signup'
      ? 'Create Member Account'
      : isAdminLogin
        ? 'Sign In to Admin Portal'
        : 'Sign In as User';

  return (
    <div className="min-h-screen bg-[#F7F8F1] text-[#1E3028] flex flex-col">
      {/* Top Bar with Back to Home */}
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#174D38] hover:text-[#27845A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('landing')}
          className="font-heading text-xl font-extrabold text-[#174D38] tracking-tight cursor-pointer"
        >
          ecosort*
        </button>
      </header>

      {/* Centered Split / Card Layout */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#A9C8A5]/50 rounded-[28px] shadow-[0_12px_36px_rgba(23,77,56,0.08)] overflow-hidden">
          {/* Left EcoSort Brand Panel */}
          <div className="lg:col-span-5 bg-[#174D38] text-white p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#27845A] text-white text-xs font-semibold">
                <Leaf className="w-3.5 h-3.5 text-[#A9C8A5]" />
                <span>EcoSort Platform</span>
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
                {isAdminLogin
                  ? 'Platform operations & verification console.'
                  : 'Smart sorting, verified pickups & zero-waste reuse.'}
              </h2>
              <p className="text-sm text-[#E2ECE3] leading-relaxed">
                {isAdminLogin
                  ? 'Oversee scheduled household pickups, triage community waste reports, and verify regional recycling centres.'
                  : 'Scan tricky packaging with AI vision, chat with EcoBot, book doorstep collections, and share reusable goods on EcoExchange.'}
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2 text-xs text-[#E2ECE3]">
              <p className="font-semibold text-white">
                {isAdminLogin ? 'Admin Access Scope' : 'Member Workspace Includes'}
              </p>
              <ul className="space-y-1.5 text-[#D2E4D4]">
                {isAdminLogin ? (
                  <>
                    <li>· Manage collection dispatch &amp; provider assignments</li>
                    <li>· Review and resolve community waste reports</li>
                    <li>· Verify &amp; add regional recycling drop-off centres</li>
                  </>
                ) : (
                  <>
                    <li>· AI Waste Scanner &amp; Live Multi-Item Radar</li>
                    <li>· 3D Depth Volume Booking &amp; EcoBot Guidance</li>
                    <li>· EcoExchange Reuse Marketplace &amp; EcoRewards</li>
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center space-y-6">
            {/* Role Selection Toggle at the Top of Login Card */}
            {mode === 'login' && (
              <div
                className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#F7F8F1] border border-[#A9C8A5]/50"
                role="tablist"
                aria-label="Account role selection"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedRole === 'user'}
                  onClick={() => handleRoleChange('user')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedRole === 'user'
                      ? 'bg-[#174D38] text-white shadow-xs'
                      : 'text-[#1E3028] hover:bg-[#A9C8A5]/25'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>User Login</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedRole === 'admin'}
                  onClick={() => handleRoleChange('admin')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedRole === 'admin'
                      ? 'bg-[#174D38] text-white shadow-xs'
                      : 'text-[#1E3028] hover:bg-[#A9C8A5]/25'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Login</span>
                </button>
              </div>
            )}

            <div className="space-y-1">
              <h1 className="font-heading text-2xl font-bold text-[#174D38]">
                {mode === 'signup'
                  ? 'Create EcoSort Account'
                  : isAdminLogin
                    ? 'Admin Portal Sign In'
                    : 'Welcome Back'}
              </h1>
              <p className="text-xs sm:text-sm text-[#465E51] leading-relaxed">
                {subtitle}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'signup' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold text-[#1E3028] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ananya Rao"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] text-[#1E3028] focus:bg-white focus:outline-none focus:border-[#27845A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-city"
                      className="block text-xs font-semibold text-[#1E3028] mb-1.5"
                    >
                      City / Neighbourhood
                    </label>
                    <input
                      id="auth-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Greenwood Metro"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] text-[#1E3028] focus:bg-white focus:outline-none focus:border-[#27845A]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-[#1E3028] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#556B5E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      isAdminLogin ? 'admin@ecosort.example' : 'member@ecosort.example'
                    }
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] text-[#1E3028] focus:bg-white focus:outline-none focus:border-[#27845A]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-[#1E3028] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#556B5E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'signup' ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] text-[#1E3028] focus:bg-white focus:outline-none focus:border-[#27845A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#556B5E] hover:text-[#174D38] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#174D38] hover:bg-[#27845A] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitLabel}
              </button>
            </form>

            {/* Demo Quick-Login Support (when Firebase Auth is not configured) */}
            {mode === 'login' && (
              <div className="space-y-3 pt-1">
                <div className="relative flex items-center justify-center">
                  <div className="border-t border-[#DCE5D9] w-full" />
                  <span className="px-3 bg-white text-[11px] font-medium text-[#556B5E] whitespace-nowrap">
                    Demo Mode Quick Access
                  </span>
                  <div className="border-t border-[#DCE5D9] w-full" />
                </div>

                <button
                  type="button"
                  onClick={handleDemoQuickLogin}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F7F8F1] hover:bg-[#A9C8A5]/25 border border-[#A9C8A5] text-[#174D38] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#27845A]" />
                  <span>
                    One-Click Demo Login ({selectedRole === 'admin' ? 'Admin' : 'User'})
                  </span>
                </button>
              </div>
            )}

            {/* Toggle between Login and Sign Up */}
            <div className="pt-2 border-t border-[#E8EFE6] text-center text-xs text-[#465E51]">
              {mode === 'login' ? (
                <span>
                  New to EcoSort?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                    className="font-bold text-[#27845A] hover:text-[#174D38] hover:underline cursor-pointer"
                  >
                    Create an account
                  </button>
                </span>
              ) : (
                <span>
                  Already have an EcoSort account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className="font-bold text-[#27845A] hover:text-[#174D38] hover:underline cursor-pointer"
                  >
                    Back to Login
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
