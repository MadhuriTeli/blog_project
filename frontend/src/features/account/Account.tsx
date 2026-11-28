import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Camera, Lock, Trash2, User as UserIcon } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { uploadProfilePicture, deleteProfilePicture, updateProfile, changePassword, deleteAccount } from "./api";

export function Account() {
    const { user, refresh, logout } = useAuth();
    const [username, setUsername] = useState(user?.username || "");
    const [email, setEmail] = useState(user?.email || "");
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const nav = useNavigate();
    useEffect(() => {
        setUsername(user?.username || "");
        setEmail(user?.email || "");
    }, [user]);
    if (!user) return <NavigateToLogin />;
    const run = async (fn: () => Promise<unknown>, msg: string) => {
        setBusy(true);
        setError("");
        setNotice("");
        try {
            await fn();
            await refresh();
            setNotice(msg);
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };
    return (
        <main className="account-layout">
            <div className="page-intro">
                <div className="eyebrow muted">YOUR SPACE</div>
                <h1>
                    Account settings<span className="brand-dot">.</span>
                </h1>
                <p>Manage your profile and keep your account up to date.</p>
            </div>
            {notice && <div className="alert success">{notice}</div>}
            {error && <div className="alert error">{error}</div>}
            <div className="settings-grid">
                <section className="settings-card profile-summary">
                    <img className="profile-large" src={user.image_path} alt={`${user.username} profile`} />
                    <h3>{user.username}</h3>
                    <p>{user.email}</p>
                    <Link className="text-link" to={`/users/${user.id}/posts`}>
                        View your stories <ArrowRight size={15} />
                    </Link>
                    <div className="upload-control">
                        <label className="btn btn-outline file-btn">
                            <Camera size={15} /> Change photo
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                            />
                        </label>
                        {file && (
                            <>
                                <small>{file.name}</small>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => {
                                        void run(
                                            () =>
                                                uploadProfilePicture(user.id, file),
                                            "Profile photo updated.",
                                        ).then(() => setFile(null));
                                    }}
                                >
                                    Upload
                                </button>
                            </>
                        )}
                        {user.image_file && (
                            <button
                                className="text-link"
                                onClick={() =>
                                    void run(
                                        () =>
                                            deleteProfilePicture(user.id),
                                        "Profile photo removed.",
                                    )
                                }
                            >
                                Remove photo
                            </button>
                        )}
                    </div>
                </section>
                <section className="settings-card">
                    <div className="settings-title">
                        <UserIcon />
                        <div>
                            <h3>Personal information</h3>
                            <p>Update your public profile details.</p>
                        </div>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            void run(
                                () =>
                                    updateProfile(user.id, username, email),
                                "Profile updated.",
                            );
                        }}
                    >
                        <label className="input-label">
                            Username
                            <input
                                className="field"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </label>
                        <label className="input-label">
                            Email
                            <input
                                className="field"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </label>
                        <button className="btn btn-primary" disabled={busy}>
                            Save changes
                        </button>
                    </form>
                </section>
                <section className="settings-card">
                    <div className="settings-title">
                        <Lock />
                        <div>
                            <h3>Change password</h3>
                            <p>Use a strong, unique password.</p>
                        </div>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            void run(
                                () =>
                                    changePassword(current, next),
                                "Password changed.",
                            ).then(() => {
                                setCurrent("");
                                setNext("");
                            });
                        }}
                    >
                        <label className="input-label">
                            Current password
                            <input
                                className="field"
                                type="password"
                                value={current}
                                onChange={(e) => setCurrent(e.target.value)}
                                required
                            />
                        </label>
                        <label className="input-label">
                            New password
                            <input
                                className="field"
                                type="password"
                                minLength={8}
                                value={next}
                                onChange={(e) => setNext(e.target.value)}
                                required
                            />
                        </label>
                        <button className="btn btn-primary" disabled={busy}>
                            Update password
                        </button>
                    </form>
                </section>
                <section className="settings-card danger-zone">
                    <div className="settings-title">
                        <Trash2 />
                        <div>
                            <h3>Delete account</h3>
                            <p>This permanently removes your account and posts.</p>
                        </div>
                    </div>
                    <button
                        className="btn btn-danger"
                        onClick={async () => {
                            if (
                                confirm(
                                    "Delete your account permanently? This cannot be undone.",
                                )
                            ) {
                                try {
                                    await deleteAccount(user.id);
                                    logout();
                                    nav("/");
                                } catch (e) {
                                    setError((e as Error).message);
                                }
                            }
                        }}
                    >
                        Delete account
                    </button>
                </section>
            </div>
        </main>
    );
}
function NavigateToLogin() {
    const nav = useNavigate();

    useEffect(() => {
        nav("/login");
    }, [nav]);

    return null;
}
