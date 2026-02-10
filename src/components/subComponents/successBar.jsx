import { useApp } from "../../context/context";
import { createSuccessChecklist } from "../../indexeddb/dbCreate";
import { useState, useEffect } from "react";
import { fetchSuccessChecklist } from "../../indexeddb/dbFetch";
import { db } from "../../indexeddb/db";

export function CreateSuccessList() {
    const { userId } = useApp();
    const [title, setTitle] = useState();
    const [discription, SetDiscription] = useState();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId) return
        try {
            if (!title) return
            await createSuccessChecklist(
                userId,
                title,
                discription,
                'pending',
                'null'
            )
            setTitle("")
            SetDiscription("")

        }
        catch (err) {
            console.error("Submit error:", err);
        }
    }

    return (
        <>
            <div className="formSec">
                <form className="form" onSubmit={handleSubmit}>
                    <label>
                        <p>
                            Title
                        </p>
                        <input
                            value={title}
                            className="inputs successI"
                            placeholder="E.g. Buy house"
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </label>
                    <label>
                        <p>
                            Discription
                        </p>
                        <textarea value={discription} className="inputs successI" placeholder="E.g. Buy house" onChange={(e) => SetDiscription(e.target.value)} />
                    </label>
                    <button type="submit" className="inputs successI">Add</button>
                </form>
            </div>
        </>
    )
}

async function updateSuccessChecklistStatus(id, status) {
    await db.successChecklist.update(id, {
        status,
        completedAt: status === "completed" ? new Date().toISOString() : null
    });
}

function CircularProgress({ percentage, onClick }) {
    const radius = 60;
    const stroke = 8;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset =
        circumference - (percentage / 100) * circumference;

    return (
        <>
            <p>
                Success rate
            </p>
            <svg
                height={radius * 2}
                width={radius * 2}
                onClick={onClick}
                style={{ cursor: "pointer" }}
            >
                <circle
                    stroke="#ffffff50"
                    fill="transparent"
                    strokeWidth={stroke}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
                <circle
                    stroke="#fff"
                    fill="transparent"
                    strokeWidth={stroke}
                    strokeDasharray={`${circumference} ${circumference}`}
                    style={{
                        strokeDashoffset,
                        transition: "stroke-dashoffset 0.5s ease"
                    }}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
                <text
                    x="50%"
                    y="50%"
                    dominantBaseline="middle"
                    textAnchor="middle"
                    fill="#333"
                    fontSize="18"
                    fontWeight="bold"
                >
                    {percentage}
                </text>
            </svg>
        </>
    );
}

export function SuccessChartShow() {
    const { userId } = useApp();
    const [datas, setDatas] = useState([]);
    const [showChecklist, setShowChecklist] = useState(false);

    useEffect(() => {
        if (!userId) return;
        const loadSuccess = async () => {
            const data = await db.successChecklist
                .where("userId")
                .equals(userId)
                .toArray();
            setDatas(data || []);
        };
        loadSuccess();
    }, [userId]);

    const total = datas.length;
    const completed = datas.filter(d => d.status === "completed").length;

    const percentage =
        total === 0 ? 0 : Math.round((completed / total) * 100);

    const toggleStatus = async (item) => {
        const newStatus =
            item.status === "completed" ? "pending" : "completed";

        await updateSuccessChecklistStatus(item.id, newStatus);

        setDatas(prev =>
            prev.map(d =>
                d.id === item.id
                    ? {
                        ...d,
                        status: newStatus,
                        completedAt:
                            newStatus === "completed"
                                ? new Date().toISOString()
                                : null
                    }
                    : d
            )
        );
    };

    return (
        <div style={{ color: "#333", display: "flex", justifyContent: "center", alignItems: "center", padding: "5px", height: "100%", overflowY: "auto", flexDirection:"column" }}>
            {!showChecklist && (
                <CircularProgress
                    percentage={percentage}
                    onClick={() => setShowChecklist(true)}
                />
            )}

            {showChecklist && (
                <div style={{ height: "100%", width:"100%" }}>
                    <div
                        onClick={() => setShowChecklist(false)}
                        style={{
                            marginBottom: "15px",
                            cursor: "pointer",
                            opacity: 0.7
                        }}
                    >
                        ← Back
                    </div>

                    {datas.map(data => (
                        <div
                            key={data.id}
                            onClick={() => toggleStatus(data)}
                            style={{
                                padding: "6px",
                                width:"95%",
                                margin: "5px",
                                borderRadius: "8px",
                                cursor: "pointer",
                                fontSize: "12px",
                                background:
                                    data.status === "completed"
                                        ? "#1f7a1f"
                                        : "#ffffff50",
                                textDecoration:
                                    data.status === "completed"
                                        ? "line-through"
                                        : "none"
                            }}
                        >
                            {data.title}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}