import { createUser } from "../indexeddb/dbCreate";
import { useState } from "react";
import { useApp } from "../context/context";
import "../styles/userCreate.css";

export default function UserCreatePage() {
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);

    const { setUserId, setUserName } = useApp();

    const handleCreate = async () => {
        if (!name.trim()) return;

        setLoading(true);

        try {
            const user = await createUser(name.trim());

            // 🔑 THIS IS THE IMPORTANT PART
            setUserId(user.id);
            setUserName(user.username);

        } catch (err) {
            console.error("User creation failed", err);
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="userCreateWrapper">
            <div className="userCreateCard">
                <h2 className="appTitle">MyPlan</h2>

                <p className="subtitle">
                    Let’s get started
                </p>

                <input
                    className="usernameInput"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <button
                    className="userSubmitBtn"
                    disabled={!name.trim() || loading}
                    onClick={handleCreate}
                >
                    {loading ? "Creating..." : "Add me"}
                </button>
            </div>
        </div>
    );
}