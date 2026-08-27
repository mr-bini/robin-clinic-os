import Link from "next/link";

const footerLinks = {
  Platform: [
    { label: "Patient Management", href: "#" },
    { label: "Appointments", href: "#" },
    { label: "EMR", href: "#" },
    { label: "Laboratory", href: "#" },
    { label: "Pharmacy", href: "#" },
    { label: "Billing", href: "#" },
  ],
  Company: [
    { label: "About", href: "#" },
    { label: "Contact", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Blog", href: "#" },
  ],
  Support: [
    { label: "Help Center", href: "#" },
    { label: "Documentation", href: "#" },
    { label: "Contact Support", href: "#" },
  ],
  Legal: [
    { label: "Privacy", href: "#" },
    { label: "Terms", href: "#" },
    { label: "Security", href: "#" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-hairline/60 bg-surface-soft/40">
      <div className="mx-auto max-w-[1280px] w-[calc(100%-48px)]">
        {/* Main Footer */}
        <div className="py-20 grid grid-cols-2 md:grid-cols-6 gap-12">
          {/* Brand */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold text-sm">
                R
              </div>
              <span className="text-[15px] font-semibold text-ink">
                Robin Clinic OS
              </span>
            </Link>
            <p className="text-[14px] text-body leading-relaxed max-w-[240px]">
              Modern clinic management, built for Ethiopia.
            </p>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-[13px] font-semibold text-ink mb-4">
                {category}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-[13px] text-body hover:text-ink transition-colors duration-150"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="py-8 border-t border-hairline/60 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-[12px] text-muted-soft">
            &copy; {new Date().getFullYear()} Robin Clinic OS. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <a href="#" className="text-[12px] text-muted-soft hover:text-ink transition-colors">
              Privacy
            </a>
            <a href="#" className="text-[12px] text-muted-soft hover:text-ink transition-colors">
              Terms
            </a>
            <a href="#" className="text-[12px] text-muted-soft hover:text-ink transition-colors">
              Security
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
