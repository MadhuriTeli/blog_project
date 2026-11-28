import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Edit3, Trash2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { dateLabel } from "../../services/api";
import type { User, Post, Page } from "../../types";
import { deletePost, getAuthorProfile, getPost, updatePost } from "./api";
import { PostCard } from "./Feed";

export function Profile() {
    const { id } = useParams();
    const [profile, setProfile] = useState<User | null>(null);
    const [page, setPage] = useState<Page<Post> | null>(null);
    const [error, setError] = useState("");
    useEffect(() => {
        getAuthorProfile(id ?? "")
            .then(({ user, posts }) => {
                setProfile(user);
                setPage(posts);
            })
            .catch((e) => setError(e.message));
    }, [id]);
    return (
        <main className="content-section profile-page">
            <Link to="/" className="back-link">
                <ChevronLeft size={15} /> All stories
            </Link>
            {error ? (
                <div className="alert error">{error}</div>
            ) : !profile ? (
                <div className="loading">Loading profile…</div>
            ) : (
                <>
                    <div className="profile-header">
                        <img src={profile.image_path} alt={`${profile.username} profile`} />
                        <div>
                            <div className="eyebrow muted">COMMUNITY AUTHOR</div>
                            <h1>
                                {profile.username}
                                <span className="brand-dot">.</span>
                            </h1>
                            <p>{page?.total ?? 0} stories shared</p>
                        </div>
                    </div>
                    <div className="section-heading">
                        <h2>Stories by {profile.username}</h2>
                    </div>
                    <div className="post-grid">
                        {page?.posts.map((p, i) => (
                            <PostCard key={p.id} post={p} index={i} />
                        ))}
                    </div>
                    {page?.posts.length === 0 && (
                        <div className="empty">No stories published yet.</div>
                    )}
                </>
            )}
        </main>
    );
}
export function PostPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const [post, setPost] = useState<Post | null>(null);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(false);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const nav = useNavigate();
    const load = () =>
        getPost(id ?? "")
            .then((p) => {
                setPost(p);
                setTitle(p.title);
                setContent(p.content);
            })
            .catch((e) => setError(e.message));
    useEffect(() => {
        load();
    }, [id]);
    if (error)
        return (
            <main className="simple-wrap">
                <div className="alert error">{error}</div>
                <Link to="/">Return home</Link>
            </main>
        );
    if (!post) return <div className="loading">Loading story…</div>;
    const own = user?.id === post.user_id;
    return (
        <main className="article-wrap">
            <Link to="/" className="back-link">
                <ChevronLeft size={15} /> Back to stories
            </Link>
            <article className="article">
                <div className="eyebrow muted">
                    COMMUNITY STORY · {dateLabel(post.date_posted)}
                </div>
                {editing ? (
                    <form
                        onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                                await updatePost(post.id, title, content);
                                setEditing(false);
                                load();
                            } catch (e) {
                                setError((e as Error).message);
                            }
                        }}
                    >
                        <input
                            className="field title-field"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                        <textarea
                            className="field"
                            rows={12}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            required
                        />
                        <div className="form-actions">
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => setEditing(false)}
                            >
                                Cancel
                            </button>
                            <button className="btn btn-primary">Save story</button>
                        </div>
                    </form>
                ) : (
                    <>
                        <h1>{post.title}</h1>
                        <div className="article-author">
                            <img src={post.author.image_path} alt={`${post.author.username} profile`} loading="lazy" />
                            <div>
                                <Link to={`/users/${post.author.id}/posts`}>
                                    <strong>{post.author.username}</strong>
                                </Link>
                                <small>Contributor · {dateLabel(post.date_posted)}</small>
                            </div>
                        </div>
                        <div className="article-body">
                            {post.content.split("\n").map((line, i) => (
                                <p key={i}>{line || " "}</p>
                            ))}
                        </div>
                    </>
                )}
                {own && !editing && (
                    <div className="article-actions">
                        <button
                            className="btn btn-outline"
                            onClick={() => setEditing(true)}
                        >
                            <Edit3 size={15} /> Edit story
                        </button>
                        <button
                            className="btn btn-danger"
                            onClick={async () => {
                                if (confirm("Delete this story?")) {
                                    await deletePost(post.id);
                                    nav("/");
                                }
                            }}
                        >
                            <Trash2 size={15} /> Delete story
                        </button>
                    </div>
                )}
            </article>
        </main>
    );
}
export function NotFound() {
    return (
        <main className="empty not-found">
            <h1>
                404<span className="brand-dot">.</span>
            </h1>
            <h2>This page wandered off.</h2>
            <Link to="/" className="btn btn-primary">
                Back to the stories
            </Link>
        </main>
    );
}
