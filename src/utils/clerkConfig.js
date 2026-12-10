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
  cssLayerName: 'clerk',
  variables: {
    colorPrimary: '#10b981',
    colorPrimaryForeground: '#ffffff',
    colorNeutral: '#e2e8f0',
    colorBackground: '#0b1324',
    colorForeground: '#f8fafc',
    colorMuted: '#111c33',
    colorMutedForeground: '#94a3b8',
    colorInput: '#111c33',
    colorInputForeground: '#f8fafc',
    colorBorder: 'rgba(148, 163, 184, 0.22)',
    colorRing: 'rgba(16, 185, 129, 0.35)',
    colorDanger: '#fb7185',
    borderRadius: '0.85rem',
    fontFamily: 'inherit',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox:
      'w-full max-w-md border border-slate-800/90 shadow-2xl shadow-black/50 rounded-3xl overflow-hidden bg-[#0B1324]',
    card: 'w-full bg-[#0B1324] shadow-none',
    headerTitle: 'text-white font-extrabold tracking-tight',
    headerSubtitle: 'text-slate-400',
    socialButtonsBlockButton:
      'bg-[#162033] border border-slate-700/80 text-white hover:bg-slate-800 transition rounded-xl min-h-[44px]',
    socialButtonsBlockButtonText: 'text-white font-semibold',
    dividerLine: 'bg-slate-800',
    dividerText: 'text-slate-400 text-xs font-semibold uppercase',
    formFieldLabel: 'text-slate-200 text-xs font-bold',
    formFieldInput:
      'bg-[#111C33] border border-slate-700/80 text-white placeholder:text-slate-500 rounded-xl focus:border-emerald-500 focus:ring-emerald-500/30 min-h-[44px]',
    formFieldInputShowPasswordButton: 'text-slate-300 hover:text-white',
    formButtonPrimary:
      'bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl min-h-[44px] shadow-lg shadow-emerald-600/25 transition',
    footer: 'bg-[#081020] border-t border-slate-800/80',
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
