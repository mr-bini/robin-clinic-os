export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      {/* Left: Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-surface-soft/50">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>

      {/* Right: Branding */}
      <div className="hidden lg:flex flex-1 bg-surface-dark text-on-dark items-center justify-center relative overflow-hidden">
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,_var(--color-primary)_0%,_transparent_50%)] opacity-15" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_80%,_var(--color-primary)_0%,_transparent_50%)] opacity-10" />

        <div className="relative z-10 max-w-md text-center px-8">
          <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center text-on-primary font-bold text-xl mx-auto mb-8">
            R
          </div>
          <h2 className="text-[28px] font-semibold tracking-tight mb-3">
            Robin Clinic OS
          </h2>
          <p className="text-on-dark-soft text-[15px] leading-relaxed max-w-sm mx-auto">
            The operating system for modern clinics in Ethiopia. Manage patients, billing, and more.
          </p>

          <div className="mt-16 space-y-4">
            {[
              { icon: "🏥", text: "Complete EMR with SOAP notes" },
              { icon: "🧪", text: "Integrated lab ordering & results" },
              { icon: "💊", text: "Pharmacy inventory management" },
              { icon: "💳", text: "ETB billing & insurance claims" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-left">
                <span className="text-lg">{item.icon}</span>
                <span className="text-[13px] text-on-dark-soft">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      </div>
    </div>
  );
}
