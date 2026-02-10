import { useEffect, useState } from "react";
import { useApp } from "../../context/context";
import {
    fetchNotes,
    fetchNoteContexts,
    fetchMedia
} from "../../indexeddb/dbFetch";
import {
    createNotes,
    createNoteContexts,
    addMedia
} from "../../indexeddb/dbCreate";
import { db } from "../../indexeddb/db";

/* ================= NOTES ================= */

export function Notes() {
    const { userId } = useApp();
    const [notes, setNotes] = useState([]);
    const [activeNote, setActiveNote] = useState(null);
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");

    useEffect(() => {
        if (!userId) return;
        loadNotes();
    }, [userId]);

    const loadNotes = async () => {
        const data = await fetchNotes(userId);
        setNotes(data);
    };

    const addNote = async () => {
        if (!title) return;
        const note = await createNotes(userId, title, desc);
        setNotes(p => [...p, note]);
        setTitle("");
        setDesc("");
    };

    const deleteNote = async (id) => {
        await db.notes.update(id, { deletedAt: Date.now() });
        setNotes(p => p.filter(n => n.id !== id));
    };

    if (activeNote) {
        return <NoteDetail note={activeNote} onBack={() => setActiveNote(null)} />;
    }

    return (
        <div className="notesContainer">
            <h3>Notes</h3>

            <input className="inputs" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
            <input className="inputs" placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} />
            <button className="inputs" onClick={addNote}>Add Note</button>

            {notes.map(n => (
                <div key={n.id} className="inputs noteRow">
                    <div onClick={() => setActiveNote(n)}>
                        <strong>{n.title}</strong>
                        <p>{n.description}</p>
                    </div>
                    <button className="notesI" onClick={() => deleteNote(n.id)}>Delete</button>
                </div>
            ))}
        </div>
    );
}

/* ================= NOTE DETAIL ================= */

function NoteDetail({ note, onBack }) {
    const { userId } = useApp();
    const [contexts, setContexts] = useState([]);
    const [activeContext, setActiveContext] = useState(null);
    const [text, setText] = useState("");
    const [activeImageList, setActiveImageList] = useState(null);

    useEffect(() => {
        loadContexts();
    }, [note.id]);

    const loadContexts = async () => {
        const all = await fetchNoteContexts(userId);
        setContexts(all.filter(c => c.notesId === note.id));
    };

    const addContext = async () => {
        if (!text) return;
        const ctx = await createNoteContexts(userId, note.id, text, contexts.length + 1);
        setContexts(p => [...p, ctx]);
        setText("");
    };

    const deleteContext = async (id) => {
        await db.noteContexts.update(id, { deletedAt: Date.now() });
        setContexts(p => p.filter(c => c.id !== id));
    };

    if (activeContext) {
        return <ContextView context={activeContext} onBack={() => setActiveContext(null)} />;
    }

    if (activeImageList) {
        return (
            <ImageListView
                list={activeImageList}
                onBack={() => setActiveImageList(null)}
            />
        );
    }

    return (
        <div className="notesDe">
            <button className="inputs" onClick={onBack}>← Back</button>
            <h3>{note.title}</h3>
            <div className="addcon">
                <input className="inputs" placeholder="New context" value={text} onChange={e => setText(e.target.value)} />
                <button className="inputs" onClick={addContext}>Add Context</button>
            </div>
            <div className="detailContainer">
                <div className="detailSec">

                    {contexts.map(c => (
                        <div key={c.id} className="notesCon">
                            <div className="inputs" onClick={() => setActiveContext(c)}>
                                {c.context.slice(0, 40)}...
                            </div>
                            <button className="inputs" onClick={() => deleteContext(c.id)}>Delete</button>
                        </div>
                    ))}
                </div>
            </div>
            <ImageLists
                noteId={note.id}
                onOpenList={setActiveImageList}
            />
        </div>
    );
}

/* ================= CONTEXT VIEW ================= */

function ContextView({ context, onBack }) {
    const [text, setText] = useState(context.context);
    const [edit, setEdit] = useState(false);

    const save = async () => {
        await db.noteContexts.update(context.id, { context: text });
        setEdit(false);
    };

    return (
        <div className="contZoom">
            <button className="inputs" onClick={onBack}>← Back</button>
            {edit ? (
                <>
                    <textarea value={text} onChange={e => setText(e.target.value)} />
                    <button className="inputs" onClick={save}>Save</button>
                </>
            ) : (
                <>
                    <p className="textA">{text}</p>
                    <button className="inputs" onClick={() => setEdit(true)}>Edit</button>
                </>
            )}
        </div>
    );
}

/* ================= IMAGE LISTS ================= */

function ImageLists({ noteId, onOpenList }) {
    const { userId } = useApp();
    const [lists, setLists] = useState([]);
    const [title, setTitle] = useState("");

    useEffect(() => {
        loadLists();
    }, [noteId]);

    const loadLists = async () => {
        const media = await fetchMedia(userId);
        setLists(media.filter(m => m.linkedType === "imageList" && m.linkedId === noteId));
    };

    const addList = async () => {
        if (!title) return;
        const list = await addMedia(userId, "imageList", noteId, { title, images: [] });
        setLists(p => [...p, list]);
        setTitle("");
    };

    const deleteList = async (id) => {
        await db.media.update(id, { deletedAt: Date.now() });
        setLists(p => p.filter(l => l.id !== id));
    };

    return (
        <>
            <div className="addcon">
                <input className="inputs" placeholder="List title" value={title} onChange={e => setTitle(e.target.value)} />
                <button className="inputs" onClick={addList}>Add Image List</button>
            </div>
            <div className="imageList">
                <h4>Image Lists</h4>
                <div className="detailSec">
                    {lists.map(l => (
                        <div className="notesCon" key={l.id}>
                            <span className="inputs" onClick={() => onOpenList(l)}>
                                {l.blob.title}
                            </span>
                            <button className="inputs" onClick={() => deleteList(l.id)}>Delete</button>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

/* ================= IMAGE LIST VIEW ================= */

function ImageListView({ list, onBack }) {
    const { userId } = useApp();
    const [images, setImages] = useState([]);

    useEffect(() => {
        loadImages();
    }, [list.id]);

    const loadImages = async () => {
        const media = await fetchMedia(userId);
        const imgs = media
            .filter(m => m.linkedType === "image" && m.linkedId === list.id)
            .sort((a, b) => a.order - b.order);

        setImages(imgs);
    };

    const addImages = async (e) => {
        const files = Array.from(e.target.files);
        let orderStart = images.length + 1;

        for (const file of files) {
            await addMedia(
                userId,
                "image",
                list.id,
                file,
                orderStart++
            );
        }

        loadImages();
    };

    const deleteImage = async (id) => {
        await db.media.update(id, { deletedAt: Date.now() });
        setImages(p => p.filter(i => i.id !== id));
    };

    return (
        <div className="imageListView">
            <button className="inputs" onClick={onBack}>← Back</button>
            <h4>{list.blob.title}</h4>

            <input
                type="file"
                accept="image/*"
                multiple
                onChange={addImages}
            />

            <div className="imageGrid">
                {images.map(img => (
                    <div key={img.id} className="imageItem">
                        <img className="imagesN"
                            src={URL.createObjectURL(img.blob)}
                            alt=""
                        />
                        <button className="inputs" onClick={() => deleteImage(img.id)}>Delete</button>
                    </div>
                ))}
            </div>
        </div>
    );
}