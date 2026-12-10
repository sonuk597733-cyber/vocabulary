export const CLERK_PUBLISHABLE_KEY =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim() || '';

export const CLERK_BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

export const isClerkConfigured = Boolean(
  CLERK_PUBLISHABLE_KEY &&
    !CLERK_PUBLISHABLE_KEY.includes('your_clerk_publishable_key') &&
    (CLERK_PUBLISHABLE_KEY.startsWith('pk_test_') ||
      CLERK_PUBLISHABLE_KEY.startsWith('pk_live_'))
);

export const clerkAppearance = {
  variables: {
    colorPrimary: '#10b981',
    colorBackground: '#0b1324',
    colorInputBackground: '#111c33',
    colorInputText: '#f8fafc',
    colorText: '#f8fafc',
    colorTextSecondary: '#94a3b8',
    colorDanger: '#fb7185',
    borderRadius: '0.9rem',
    fontFamily: 'inherit',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    card: 'w-full max-w-md bg-[#0B1324] border border-slate-800/90 shadow-2xl shadow-black/50 rounded-3xl',
    headerTitle: 'text-white font-extrabold tracking-tight',
    headerSubtitle: 'text-slate-400',
    socialButtonsBlockButton:
      'bg-slate-900 border border-slate-700/80 text-white hover:bg-slate-800 transition rounded-xl min-h-[44px]',
    socialButtonsBlockButtonText: 'text-slate-100 font-semibold',
    dividerLine: 'bg-slate-800',
    dividerText: 'text-slate-500 text-xs font-semibold uppercase',
    formFieldLabel: 'text-slate-300 text-xs font-bold',
    formFieldInput:
      'bg-[#111C33] border border-slate-700/80 text-white rounded-xl focus:border-emerald-500 focus:ring-emerald-500/30 min-h-[44px]',
    formButtonPrimary:
      'bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl min-h-[44px] shadow-lg shadow-emerald-600/25 transition',
    footerActionText: 'text-slate-400',
    footerActionLink: 'text-emerald-400 hover:text-emerald-300 font-bold',
    identityPreviewText: 'text-slate-200',
    identityPreviewEditButton: 'text-emerald-400 hover:text-emerald-300',
    userButtonPopoverCard:
      'bg-[#0B1324] border border-slate-800 shadow-2xl rounded-2xl text-white',
    userButtonPopoverActionButton: 'text-slate-200 hover:bg-slate-800/80 rounded-xl',
    userButtonPopoverActionButtonText: 'text-slate-200 font-medium',
    userButtonPopoverFooter: 'hidden',
  },
};
