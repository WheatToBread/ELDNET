export default function AuthLayout({ children }) {
  return (
    <main className="auth-layout">
      <a href="#auth-form" className="auth-brand" aria-label="UniBook Exchange">Uni<span>Book</span><small>Campus exchange</small></a>
      <div className="auth-content" id="auth-form">{children}</div>
      <p className="auth-footnote">Your books have another semester.</p>
    </main>
  );
}
