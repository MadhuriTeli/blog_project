import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, AtSign, ChevronLeft, Lock, Mail } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { login } from "../../services/api";
import { registerAccount, requestPasswordReset, resetPassword } from "./api";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
    const isLogin = mode === "login";
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const { refresh } = useAuth();
    const nav = useNavigate();
    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        if (!isLogin && password !== confirm) {
            setError("Passwords do not match.");
            return;
        }
        setBusy(true);
        try {
            if (isLogin) await login(email, password);
            else {
                await registerAccount(username, email, password);
                await login(email, password);
            }
            await refresh();
            nav("/");
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };
    return (
        <main className="auth-layout">
            <div className="auth-aside">
                <div className="eyebrow">A SPACE FOR EVERY STORY</div>
                <h1>
                    {isLogin ? (
                        <>
                            Good ideas
                            <br />
                            <em>start here.</em>
                        </>
                    ) : (
                        <>
                            Your voice
                            <br />
                            <em>belongs here.</em>
                        </>
                    )}
                </h1>
                <p>
                    {isLogin
                        ? "Pick up where you left off. Your next great read is waiting."
                        : "Create an account, find your people, and put your ideas into the world."}
                </p>
                <div className="aside-quote">
                    “The more that you read, the more things you will know. The more that
                    you learn, the more places you’ll go.”<small>— DR. SEUSS</small>
                </div>
            </div>
            <div className="auth-card">
                <div className="eyebrow muted">
                    {isLogin ? "WELCOME BACK" : "JOIN POSTLY"}
                </div>
                <h2>{isLogin ? "Sign in" : "Create your account"}</h2>
                <p className="auth-sub">
                    {isLogin
                        ? "Enter your details to access your account."
                        : "A few details and you’re part of the community."}
                </p>
                <form onSubmit={submit}>
                    {!isLogin && (
                        <label className="input-label">
                            Username
                            <div className="input-wrap">
                                <AtSign size={17} />
                                <input
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    maxLength={50}
                                    placeholder="Your display name"
                                />
                            </div>
                        </label>
                    )}
                    <label className="input-label">
                        Email address
                        <div className="input-wrap">
                            <Mail size={17} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="you@example.com"
                            />
                        </div>
                    </label>
                    <label className="input-label">
                        Password
                        <div className="input-wrap">
                            <Lock size={17} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={8}
                                placeholder="At least 8 characters"
                            />
                        </div>
                    </label>
                    {!isLogin && (
                        <label className="input-label">
                            Confirm password
                            <div className="input-wrap">
                                <Lock size={17} />
                                <input
                                    type="password"
                                    value={confirm}
                                    onChange={(e) => setConfirm(e.target.value)}
                                    required
                                    minLength={8}
                                    placeholder="Repeat your password"
                                />
                            </div>
                        </label>
                    )}
                    {error && <div className="alert error">{error}</div>}
                    <button className="btn btn-primary btn-wide" disabled={busy}>
                        {busy ? "Please wait…" : isLogin ? "Sign in" : "Create account"}{" "}
                        <ArrowRight size={16} />
                    </button>
                </form>
                {isLogin && (
                    <Link className="forgot-link" to="/forgot-password">
                        Forgot your password?
                    </Link>
                )}
                <div className="auth-switch">
                    {isLogin ? (
                        <>
                            New to Postly? <Link to="/register">Create an account</Link>
                        </>
                    ) : (
                        <>
                            Already have an account? <Link to="/login">Sign in</Link>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
}

export function Forgot() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const submit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            const r = await requestPasswordReset(email);
            setMessage(r.message);
        } catch (e) {
            setError((e as Error).message);
        }
    };
    return (
        <SimpleForm
            title="Reset your password"
            description="Enter the email associated with your account. If it exists, we’ll send reset instructions."
            onSubmit={submit}
            button="Send instructions"
        >
            {" "}
            <label className="input-label">
                Email address
                <div className="input-wrap">
                    <Mail size={17} />
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
            </label>
            {message && <div className="alert success">{message}</div>}
            {error && <div className="alert error">{error}</div>}
        </SimpleForm>
    );
}

export function Reset() {
    const [token, setToken] = useState(
        new URLSearchParams(window.location.search).get("token") || "",
    );
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const submit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            const r = await resetPassword(token, password);
            setMessage(r.message);
        } catch (e) {
            setError((e as Error).message);
        }
    };
    return (
        <SimpleForm
            title="Choose a new password"
            description="Use the secure reset token from your email and choose a new password."
            onSubmit={submit}
            button="Update password"
        >
            <label className="input-label">
                Reset token
                <div className="input-wrap">
                    <Lock size={17} />
                    <input
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        required
                    />
                </div>
            </label>
            <label className="input-label">
                New password
                <div className="input-wrap">
                    <Lock size={17} />
                    <input
                        type="password"
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
            </label>
            {message && (
                <div className="alert success">
                    {message} <Link to="/login">Sign in</Link>
                </div>
            )}
            {error && <div className="alert error">{error}</div>}
        </SimpleForm>
    );
}
function SimpleForm({
    title,
    description,
    children,
    onSubmit,
    button,
}: {
    title: string;
    description: string;
    children: ReactNode;
    onSubmit: (e: FormEvent) => void;
    button: string;
}) {
    const [busy, setBusy] = useState(false);
    const run = async (e: FormEvent) => {
        setBusy(true);
        try {
            await onSubmit(e);
        } finally {
            setBusy(false);
        }
    };
    return (
        <main className="simple-wrap">
            <form className="auth-card simple-card" onSubmit={run}>
                <div className="eyebrow muted">ACCOUNT RECOVERY</div>
                <h2>{title}</h2>
                <p className="auth-sub">{description}</p>
                {children}
                <button className="btn btn-primary btn-wide" disabled={busy}>
                    {busy ? "Please wait…" : button} <ArrowRight size={16} />
                </button>
                <Link to="/login" className="back-link">
                    <ChevronLeft size={15} /> Back to sign in
                </Link>
            </form>
        </main>
    );
}
