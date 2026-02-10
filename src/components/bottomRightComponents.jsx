import "../styles/components.css"

import { useEffect, useState } from "react";
import { useApp } from "../context/context";
import { db } from "../indexeddb/db";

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
                Water count
            </p>
            <svg height={radius * 2} width={radius * 2} onClick={onClick} style={{ cursor: "pointer" }}>
                <circle stroke="#ffffff50" fill="transparent" strokeWidth={stroke} r={normalizedRadius} cx={radius} cy={radius} />
                <circle
                    stroke="#fff"
                    fill="transparent"
                    strokeWidth={stroke}
                    strokeDasharray={`${circumference} ${circumference}`}
                    style={{ strokeDashoffset, transition: "stroke-dashoffset 0.5s ease" }}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
                <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill="#333" fontSize="18" fontWeight="bold">
                    {percentage}
                </text>
            </svg>
        </>

    );
}

function toMinutes(time12) {
    if (!time12) return null;

    const match = time12.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
    if (!match) return null;

    let h = Number(match[1]);
    const m = Number(match[2] || 0);
    const meridian = match[3].toUpperCase();

    if (meridian === "PM" && h !== 12) h += 12;
    if (meridian === "AM" && h === 12) h = 0;

    return h * 60 + m;
}

function to12Hour(minutes) {
    let h = Math.floor(minutes / 60);
    const m = minutes % 60;
    const meridian = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${m.toString().padStart(2, "0")} ${meridian}`;
}

export default function WaterCount() {
    const { userId } = useApp();
    const [profile, setProfile] = useState({
        age: "",
        weight: "",
        height: "",
        gender: "",
        wake: "",
        sleep: ""
    });
    const [plan, setPlan] = useState([]);
    const [showPlan, setShowPlan] = useState(false);

    useEffect(() => {
        if (!userId) return;
        loadTodayPlan();
    }, [userId]);

    const todayKey = new Date().toISOString().split("T")[0];

    const loadTodayPlan = async () => {
        const data = await db.foodIntake.where("userId").equals(userId).toArray();
        const today = data.find(d => d.context?.date === todayKey);
        if (today) setPlan(today.context.plan);
    };

    const generatePlan = async () => {
        const weight = Number(profile.weight);
        const gender = profile.gender;

        const rawTotal = weight * 35;
        const maxDaily = gender === "female" ? 4000 : 5000;
        const totalML = Math.min(Math.round(rawTotal), maxDaily);

        const maxPerSlot = gender === "female" ? 250 : 300;

        const wakeMin = toMinutes(profile.wake);
        const sleepMin = toMinutes(profile.sleep);

        if (wakeMin == null || sleepMin == null) {
            alert("Please enter wake and sleep time like 7:00 AM");
            return;
        }

        let duration = sleepMin - wakeMin;
        if (duration <= 0) duration += 24 * 60;

        if (duration < 8 * 60) {
            alert("Wake and sleep time must allow at least 8 hours");
            return;
        }

        const slotGap = 90;
        const slots = Math.floor(duration / slotGap);

        const plan = [];
        let remaining = totalML;
        let currentTime = wakeMin;

        for (let i = 0; i < slots && remaining > 0; i++) {
            const amount = Math.min(maxPerSlot, remaining);

            plan.push({
                id: crypto.randomUUID(),
                time: to12Hour(currentTime),
                amount,
                done: false,
                notified: false
            });

            remaining -= amount;
            currentTime += slotGap;
        }

        const context = {
            date: todayKey,
            totalML,
            plan
        };

        await db.foodIntake.put({ userId, context, createdAt: Date.now() });
        setPlan(plan);
        scheduleNotifications(plan);
    };

    const scheduleNotifications = async (planData) => {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") return;

        const registration = await navigator.serviceWorker.ready;
        const now = new Date();

        planData.forEach(item => {
            const minutes = toMinutes(item.time);
            if (minutes == null) return;
            const scheduled = new Date();
            scheduled.setHours(
                Math.floor(minutes / 60),
                minutes % 60,
                0,
                0
            );
            if (scheduled <= now) return;

            const checkDelay = scheduled - now + 15 * 60 * 1000;

            setTimeout(async () => {
                const record = await db.foodIntake.where("userId").equals(userId).first();
                if (!record) return;

                const latest = record.context.plan.find(p => p.id === item.id);
                if (!latest || latest.done || latest.notified) return;

                registration.active.postMessage({
                    type: "WATER_REMINDER",
                    body: `Time ${latest.time} • Drink ${latest.amount} ml water`
                });

                const updatedPlan = record.context.plan.map(p =>
                    p.id === item.id ? { ...p, notified: true } : p
                );

                await db.foodIntake.update(record.id, {
                    context: { ...record.context, plan: updatedPlan }
                });

                setPlan(updatedPlan);
            }, checkDelay);
        });
    };

    const toggleDone = async (item) => {
        const updated = plan.map(p =>
            p.id === item.id
                ? { ...p, done: !p.done, notified: true }
                : p
        );
        setPlan(updated);

        const record = await db.foodIntake.where("userId").equals(userId).first();
        if (record) {
            await db.foodIntake.update(record.id, {
                context: { ...record.context, plan: updated }
            });
        }
    };

    const completed = plan.filter(p => p.done).length;
    const percentage = plan.length ? Math.round((completed / plan.length) * 100) : 0;

    if (plan.length === 0) {
        return (
            <div className="compn">
                <input
                    className="inputs waterI"
                    placeholder="Age"
                    value={profile.age}
                    onChange={e => setProfile(p => ({ ...p, age: e.target.value }))}
                />
                <input
                    className="inputs waterI"
                    placeholder="Weight (kg)"
                    value={profile.weight}
                    onChange={e => setProfile(p => ({ ...p, weight: e.target.value }))}
                />
                <input
                    className="inputs waterI"
                    placeholder="Height (cm)"
                    value={profile.height}
                    onChange={e => setProfile(p => ({ ...p, height: e.target.value }))}
                />
                <input
                    className="inputs waterI"
                    placeholder="Wakeup time (7:00 AM)"
                    value={profile.wake}
                    onChange={e => setProfile(p => ({ ...p, wake: e.target.value }))}
                />

                <input
                    className="inputs waterI"
                    placeholder="Sleep time (11:00 PM)"
                    value={profile.sleep}
                    onChange={e => setProfile(p => ({ ...p, sleep: e.target.value }))}
                />
                <select
                    className="inputs waterI"
                    value={profile.gender}
                    onChange={e => setProfile(p => ({ ...p, gender: e.target.value }))}
                >
                    <option value="">Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                </select>

                <button
                    className="inputs waterI"
                    onClick={generatePlan}
                    disabled={
                        !profile.weight ||
                        !profile.gender ||
                        !profile.wake ||
                        !profile.sleep
                    }
                >
                    Create Water Plan
                </button>
            </div>
        );
    }

    return (
        <div className="compnt">
            {!showPlan && <CircularProgress percentage={percentage} onClick={() => setShowPlan(true)} />}
            {percentage === 100 && (
                <div style={{
                    marginTop: 6,
                    fontSize: "12px",
                    color: "#1f7a1f",
                    textAlign: "center"
                }}>
                    Very Good
                </div>
            )}
            {showPlan && (
                <div style={{ width: "100%" }}>
                    <div onClick={() => setShowPlan(false)} style={{ marginBottom: 10, cursor: "pointer", color: "#29282898" }}>← Back</div>
                    {plan.map(p => (
                        <div
                            key={p.id}
                            onClick={() => toggleDone(p)}
                            style={{
                                padding: 7,
                                fontSize: "12px",
                                margin: 5,
                                borderRadius: 8,
                                background: p.done ? "#1f7a1f" : "#ffffff57",
                                textDecoration: p.done ? "line-through" : "none",
                                cursor: "pointer"
                            }}
                        >
                            {p.time} – {p.amount} ml
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}