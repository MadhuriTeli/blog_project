import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, PenLine, Search, Plus, X } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { dateLabel } from "../../services/api";
import type { Post, Page } from "../../types";
import { createPost, listPosts } from "./api";

export function Feed() {
    const [page, setPage] = useState<Page<Post> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [query, setQuery] = useState("");
    const [skip, setSkip] = useState(0);
    const { user } = useAuth();
    const load = async (next = 0) => {
        setLoading(true);
        try {
            setPage(await listPosts(next, 10));
            setSkip(next);
            setError("");
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        load();
    }, []);
    const filtered =
        page?.posts.filter((p) =>
            (p.title + " " + p.content + " " + p.author.username)
                .toLowerCase()
                .includes(query.toLowerCase()),
        ) ?? [];
    return (
        <main>
            <section className="hero">
                <div className="hero-inner">
                    <div className="eyebrow">
                        <span className="pulse" /> THE COMMUNITY JOURNAL
                    </div>
                    <h1>
                        Ideas are better
                        <br />
                        <em>when shared.</em>
                    </h1>
                    <p>
                        A place for curious minds to write, discover, and connect through
                        stories that matter.
                    </p>
                    <div className="hero-actions">
                        {user ? (
                            <Link
                                className="btn btn-primary"
                                to="/"
                                onClick={() =>
                                    document
                                        .getElementById("write")
                                        ?.scrollIntoView({ behavior: "smooth" })
                                }
                            >
                                Share a story
                                <PenLine size={16} />
                            </Link>
                        ) : (
                            <Link className="btn btn-primary" to="/register">
                                Join the community
                                <ArrowRight size={16} />
                            </Link>
                        )}
                        <a className="text-link" href="#latest">
                            Explore stories <ArrowRight size={15} />
                        </a>
                    </div>
                    <div className="hero-stats">
                        <div>
                            <strong>{page?.total ?? "—"}</strong>
                            <span>STORIES</span>
                        </div>
                        <div>
                            <strong>Open</strong>
                            <span>TO EVERY VOICE</span>
                        </div>
                        <div>
                            <strong>One</strong>
                            <span>COMMUNITY</span>
                        </div>
                    </div>
                </div>
                <div className="hero-art">
                    <div className="art-card art-back">
                        <span>THE ART OF</span>
                        <strong>
                            Thinking
                            <br />
                            Deeply.
                        </strong>
                        <small>VOL. 01 / NOTES</small>
                    </div>
                    <div className="art-card art-front">
                        <span className="art-number">01</span>
                        <div className="art-lines" />
                        <strong>
                            Make room
                            <br />
                            for wonder.
                        </strong>
                        <small>POSTLY JOURNAL</small>
                    </div>
                    <div className="art-orbit" />
                </div>
            </section>
            <section id="latest" className="content-section">
                <div className="section-heading">
                    <div>
                        <div className="eyebrow muted">FRESH PERSPECTIVES </div>
                        <h2>
                            Latest stories<span className="brand-dot">.</span>
                        </h2>
                    </div>
                    <div className="search-box">
                        <Search size={17} />
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Find a story…"
                        />
                    </div>
                </div>
                {user && (
                    <div id="write">
                        <CreatePost onCreated={() => load(0)} />
                    </div>
                )}
                {error && <div className="alert error">{error}</div>}
                {loading ? (
                    <div className="loading">Gathering stories…</div>
                ) : filtered.length === 0 ? (
                    <div className="empty">
                        <BookOpen size={30} />
                        <h3>
                            {query
                                ? "No matching stories"
                                : "The page is waiting for its first story"}
                        </h3>
                        <p>
                            {query
                                ? "Try another search term."
                                : "Be the first to share something worth reading."}
                        </p>
                        {!user && (
                            <Link to="/register" className="btn btn-primary">
                                Create an account
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="post-grid">
                        {filtered.map((p, i) => (
                            <PostCard key={p.id} post={p} index={i} />
                        ))}
                    </div>
                )}
                {page && page.has_more && (
                    <div className="pagination">
                        <button
                            className="btn btn-outline"
                            onClick={() => load(skip + 10)}
                            disabled={loading}
                        >
                            Load more stories <ArrowRight size={16} />
                        </button>
                    </div>
                )}
            </section>
        </main>
    );
}

export function PostCard({ post, index }: { post: Post; index: number }) {
    return (
        <article className={`post-card card-tone-${index % 3}`}>
            <div className="card-top">
                <span className="card-category">
                    FIELD NOTES / {String(index + 1).padStart(2, "0")}
                </span>
                <span className="card-date">{dateLabel(post.date_posted)}</span>
            </div>
            <Link to={`/posts/${post.id}`} className="post-title">
                {post.title}
            </Link>
            <p className="post-excerpt">
                {post.content.length > 180
                    ? post.content.slice(0, 180) + "…"
                    : post.content}
            </p>
            <div className="post-meta">
                <Link to={`/users/${post.author.id}/posts`} className="author">
                    <img
                        src={post.author.image_path}
                        alt={`${post.author.username} profile`}
                        loading="lazy"
                        onError={(e) =>
                            (e.currentTarget.src = "/static/profile_pics/default.jpg")
                        }
                    />
                    <span>
                        By <strong>{post.author.username}</strong>
                    </span>
                </Link>
                <Link to={`/posts/${post.id}`} className="read-link">
                    Read story <ArrowRight size={15} />
                </Link>
            </div>
        </article>
    );
}

function CreatePost({ onCreated }: { onCreated: () => void }) {
    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setBusy(true);
        try {
            await createPost(title, content);
            setTitle("");
            setContent("");
            setOpen(false);
            onCreated();
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };
    return (
        <div className="create-panel">
            {!open ? (
                <button className="create-trigger" onClick={() => setOpen(true)}>
                    <span className="create-icon">
                        <Plus />
                    </span>
                    <span>
                        <strong>Have something on your mind?</strong>
                        <small>Write a story and share it with the community.</small>
                    </span>
                    <ArrowRight className="create-arrow" />
                </button>
            ) : (
                <form onSubmit={submit} className="create-form">
                    <div className="form-head">
                        <div>
                            <div className="eyebrow muted">YOUR NEXT STORY</div>
                            <h3>Start writing</h3>
                        </div>
                        <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setOpen(false)}
                        >
                            <X />
                        </button>
                    </div>
                    <input
                        className="field title-field"
                        placeholder="Give your story a title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        maxLength={100}
                    />
                    <textarea
                        className="field"
                        placeholder="Your thoughts, ideas, and stories…"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        required
                        rows={5}
                    />
                    {error && <p className="form-error">{error}</p>}
                    <div className="form-actions">
                        <span>Make it meaningful.</span>
                        <button className="btn btn-primary" disabled={busy}>
                            {busy ? "Publishing…" : "Publish story"} <ArrowRight size={15} />
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

