import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, BookOpen, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

export function Header() {
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false);
    const loc = useLocation();
    useEffect(() => setOpen(false), [loc]);
    return (
        <header className="topbar">
            <div className="nav-wrap">
                <Link to="/" className="brand">
                    <span className="brand-mark">
                        <BookOpen size={20} />
                    </span>
                    postly<span className="brand-dot">.</span>
                </Link>
                <nav className={open ? "nav-links open" : "nav-links"}>
                    <Link to="/">Explore</Link>
                    {user ? (
                        <>
                            <Link to={`/users/${user.id}/posts`}>My posts</Link>
                            <Link to="/account">Account</Link>
                            <button className="nav-logout" onClick={logout}>
                                <LogOut size={16} /> Sign out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Sign in</Link>
                            <Link className="nav-cta" to="/register">
                                Get started <ArrowRight size={15} />
                            </Link>
                        </>
                    )}
                </nav>
                <button
                    className="mobile-menu"
                    onClick={() => setOpen(!open)}
                    aria-label="Toggle menu"
                >
                    {open ? <X /> : <Menu />}
                </button>
            </div>
        </header>
    );
}
export function Footer() {
    return (
        <footer className="footer">
            <span>© {new Date().getFullYear()} Postly</span>
            <span>Thoughts worth sharing.</span>
        </footer>
    );
}
