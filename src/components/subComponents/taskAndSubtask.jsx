import { useEffect, useState } from "react";
import { useApp } from "../../context/context";
import {
    fetchGoals,
    fetchTask,
    fetchSubTask
} from "../../indexeddb/dbFetch";
import { db } from "../../indexeddb/db";

/* =======================
   DATE HELPERS
======================= */
function normalizeDate(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getDateKey(date = new Date()) {
    return date.toISOString().split("T")[0];
}

/* =======================
   LOCAL STORAGE (SUBTASK)
======================= */
function subTaskKey(subTaskId, date) {
    return `subtask:${subTaskId}:${getDateKey(date)}`;
}

function getSubTaskDone(subTaskId, date) {
    return localStorage.getItem(subTaskKey(subTaskId, date)) === "true";
}

function setSubTaskDone(subTaskId, date, value) {
    localStorage.setItem(
        subTaskKey(subTaskId, date),
        value ? "true" : "false"
    );
}

/* =======================
   TASK ACTIVE TODAY
======================= */
function isTaskActiveToday(task, goal, today) {
    const start = goal?.startingDate
        ? normalizeDate(new Date(goal.startingDate))
        : null;
    const end = goal?.endDate
        ? normalizeDate(new Date(goal.endDate))
        : null;

    if (start && today < start) return false;
    if (end && today > end) return false;

    return true; // daily default
}

/* =======================
   MAIN COMPONENT
======================= */
export default function TaskAndSubtask() {
    const { userId } = useApp();
    const today = normalizeDate(new Date());
    const todayKey = getDateKey(today);

    const [tasks, setTasks] = useState([]);
    const [activeTask, setActiveTask] = useState(null);
    const [subtasks, setSubtasks] = useState([]);

    const [subtaskStatus, setSubtaskStatus] = useState({});
    const [completedTaskIds, setCompletedTaskIds] = useState([]);

    /* =======================
       LOAD TODAY TASKS
    ======================= */
    useEffect(() => {
        if (!userId) return;

        async function load() {
            const goals = await fetchGoals(userId);
            const allTasks = await fetchTask(userId);

            const todayTasks = allTasks.filter(task => {
                const goal = goals.find(
                    g => String(g.id) === String(task.goalId)
                );
                return isTaskActiveToday(task, goal, today);
            });

            setTasks(todayTasks);
        }

        load();
    }, [userId]);

    /* =======================
       REHYDRATE COMPLETED TASKS (🔥 FIX)
    ======================= */
    useEffect(() => {
        if (!userId) return;

        async function loadCompletedTasks() {
            const records = await db.taskHistory
                .where("userId")
                .equals(userId)
                .filter(r => r.date === todayKey && r.status === "completed")
                .toArray();

            setCompletedTaskIds(records.map(r => r.taskId));
        }

        loadCompletedTasks();
    }, [userId, todayKey]);

    /* =======================
       LOAD SUBTASKS
    ======================= */
    useEffect(() => {
        if (!activeTask || !userId) return;

        async function loadSubtasks() {
            const allSubtasks = await fetchSubTask(userId);
            const filtered = allSubtasks.filter(
                s => String(s.taskId) === String(activeTask.id)
            );

            const statusMap = {};
            filtered.forEach(sub => {
                statusMap[sub.id] = getSubTaskDone(sub.id, today);
            });

            setSubtasks(filtered);
            setSubtaskStatus(statusMap);
        }

        loadSubtasks();
    }, [activeTask, userId]);

    /* =======================
       TASK COMPLETION CHECK
    ======================= */
    useEffect(() => {
        if (!activeTask || subtasks.length === 0) return;

        const allDone = subtasks.every(
            s => subtaskStatus[s.id]
        );

        if (!allDone) return;

        // update UI
        setCompletedTaskIds(prev =>
            prev.includes(activeTask.id)
                ? prev
                : [...prev, activeTask.id]
        );

        // persist ONCE per day
        db.taskHistory
            .where({
                userId,
                taskId: activeTask.id,
                date: todayKey
            })
            .first()
            .then(existing => {
                if (!existing) {
                    db.taskHistory.add({
                        userId,
                        taskId: activeTask.id,
                        goalId: activeTask.goalId,
                        date: todayKey,
                        status: "completed",
                        createdAt: new Date().toISOString()
                    });
                }
            });
    }, [subtaskStatus]);

    /* =======================
       UI
    ======================= */
    return (
        <div className="taskWrapper">
            {!activeTask && (
                <>
                    <h3>Today</h3>

                    {tasks.map(task => (
                        <div
                            key={task.id}
                            className={`tasks inputs ${
                                completedTaskIds.includes(task.id)
                                    ? "task--completed"
                                    : ""
                            }`}
                            onClick={() => setActiveTask(task)}
                        >
                            {task.title}
                        </div>
                    ))}
                </>
            )}

            {activeTask && (
                <>
                    <button
                        className="backBtn"
                        onClick={() => {
                            setActiveTask(null);
                            setSubtasks([]);
                            setSubtaskStatus({});
                        }}
                    >
                        ← Back
                    </button>

                    <h3>{activeTask.title}</h3>

                    {subtasks.map(sub => (
                        <label key={sub.id} className="subtaskItem">
                            <input
                                type="checkbox"
                                checked={!!subtaskStatus[sub.id]}
                                onChange={() => {
                                    const newValue =
                                        !subtaskStatus[sub.id];

                                    setSubtaskStatus(prev => ({
                                        ...prev,
                                        [sub.id]: newValue
                                    }));

                                    setSubTaskDone(
                                        sub.id,
                                        today,
                                        newValue
                                    );
                                }}
                            />

                            <span
                                className={
                                    subtaskStatus[sub.id]
                                        ? "subtask--done"
                                        : ""
                                }
                            >
                                {sub.title}
                            </span>
                        </label>
                    ))}
                </>
            )}
        </div>
    );
}