import { useApp } from "../../context/context";
import { createGoal, createTask, createSubTask } from "../../indexeddb/dbCreate"
import { useEffect, useState } from "react";
import { fetchGoals, fetchTask } from "../../indexeddb/dbFetch";
import "../../styles/subComponents.css"

function GoalForm({
    title,
    setTitle,
    description,
    setDescription,
    startingDate,
    setStartingDate,
    endDate,
    setEndDate,
    type,
    setType,
    handleSubmit
}) {

    return (
        <form onSubmit={handleSubmit} className="form">
            <label>
                <p>Enter goal title</p>
                <input
                    className="inputs"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="E.g. Buy a house"
                    required
                />
            </label>

            <label>
                <p>Enter goal description</p>
                <textarea
                    className="inputs"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your goal"
                />
            </label>

            <label>
                <p>Select starting date</p>
                <input
                    className="inputs"
                    type="date"
                    value={startingDate}
                    onChange={(e) => setStartingDate(e.target.value)}
                />
            </label>

            <label>
                <p>Select ending date</p>
                <input
                    className="inputs"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                />
            </label>

            <label>
                <p>Goal is for</p>
                <input
                    className="inputs"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    placeholder="E.g. Career / Health / Finance"
                />
            </label>

            <button className="inputs" type="submit">Create Goal</button>
        </form>
    );
}

function TaskForm({
    title,
    setTitle,
    description,
    setDescription,
    repetition,
    setRepetition,
    goals = [],
    selectedGoal,
    setSelectedGoal,
    handleSubmit
}) {
    return (
        <form onSubmit={handleSubmit} className="form">
            <label>
                <p>Enter task title</p>
                <input
                    className="inputs"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="E.g. complete two chapters"
                    required
                />
            </label>

            <label>
                <p>Enter task description</p>
                <textarea
                    className="inputs"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your task"
                />
            </label>

            <label>
                <p>Repetition</p>
                <input
                    className="inputs"
                    value={repetition}
                    onChange={(e) => setRepetition(e.target.value)}
                    placeholder="E.g. daily / interval / weekly"
                />
            </label>

            <label>
                <p>Link to goal</p>
                <select
                    className="inputs"
                    value={selectedGoal}
                    onChange={(e) => setSelectedGoal(e.target.value)}
                    required
                >
                    <option value="">Select a goal</option>
                    {Array.isArray(goals) && goals.map(goal => (
                        <option key={goal.id} value={goal.id}>
                            {goal.title}
                        </option>
                    ))}
                </select>
            </label>

            <button className="inputs" type="submit">
                Create Task
            </button>
        </form>
    );
}

function SubTaskForm({
    title,
    setTitle,
    description,
    setDescription,
    tasks = [],
    selectedTask,
    setSelectedTask,
    handleSubmit
}) {
    return (
        <form onSubmit={handleSubmit} className="form">
            <label>
                <p>Subtask title</p>
                <input
                    className="inputs"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="E.g. Watch lesson 1"
                    required
                />
            </label>

            <label>
                <p>Subtask description</p>
                <textarea
                    className="inputs"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe subtask"
                />
            </label>

            <label>
                <p>Link to task</p>
                <select
                    className="inputs"
                    value={selectedTask}
                    onChange={(e) => setSelectedTask(e.target.value)}
                    required
                >
                    <option value="">Select a task</option>
                    {tasks.map(task => (
                        <option key={task.id} value={task.id}>
                            {task.title}
                        </option>
                    ))}
                </select>
            </label>

            <button className="inputs" type="submit">
                Create Subtask
            </button>
        </form>
    );
}

export function CreateSettings() {
    const { userId } = useApp();

    const [title, setTitle] = useState("");
    const [activeForm, setActiveForm] = useState("goal");
    const [description, setDescription] = useState("");
    const [startingDate, setStartingDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [type, setType] = useState("");
    const [repetition, setRepetition] = useState("");
    const [goals, setGoals] = useState([]);
    const [selectedGoal, SetSelectedGoal] = useState("");
    const [tasks, setTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId) return;

        try {
            if (activeForm === "goal") {
                if (!title) return;

                await createGoal(
                    userId,
                    title,
                    description,
                    "pending",
                    startingDate,
                    endDate,
                    type
                );

                setTitle("");
                setDescription("");
                setStartingDate("");
                setEndDate("");
                setType("");
            }

            if (activeForm === "task") {
                if (!title || !selectedGoal) return;

                await createTask(
                    userId,
                    selectedGoal,
                    title,
                    description,
                    repetition,
                    "pending"
                );

                setTitle("");
                setDescription("");
                setRepetition("");
                SetSelectedGoal("");
            }

            if (activeForm === "subtask") {
                if (!title || !selectedTask) return;

                await createSubTask(
                    userId,
                    selectedTask,
                    title,
                    description,
                    "pending"
                );

                setTitle("");
                setDescription("");
                setSelectedTask("");
            }

        } catch (err) {
            console.error("Submit error:", err);
        }
    };



    useEffect(() => {
        if (!userId || activeForm !== "task") return;

        const loadGoals = async () => {
            const data = await fetchGoals(userId);
            setGoals(data || []);
        };

        loadGoals();
    }, [userId, activeForm]);

    useEffect(() => {
        if (!userId || activeForm !== "subtask") return;

        const loadTasks = async () => {
            const data = await fetchTask(userId); // or by goalId if scoped
            setTasks(data || []);
        };

        loadTasks();
    }, [userId, activeForm]);



    return (
        <div className="formContainer">
            <div className="formSec">
                <div className="buttons">
                    <button className="navButton" onClick={() => setActiveForm("goal")}>
                        goal
                    </button>
                    <button className="navButton" onClick={() => setActiveForm("task")}>
                        task
                    </button>
                    <button className="navButton" onClick={() => setActiveForm("subtask")}>
                        subtask
                    </button>
                </div>
                {activeForm === "goal" && (
                    <GoalForm
                        title={title}
                        setTitle={setTitle}
                        description={description}
                        setDescription={setDescription}
                        startingDate={startingDate}
                        setStartingDate={setStartingDate}
                        endDate={endDate}
                        setEndDate={setEndDate}
                        type={type}
                        setType={setType}
                        handleSubmit={handleSubmit}
                    />
                )}
                {activeForm === "task" && (
                    <TaskForm
                        title={title}
                        setTitle={setTitle}
                        description={description}
                        setDescription={setDescription}
                        repetition={repetition}
                        setRepetition={setRepetition}
                        goals={goals}
                        selectedGoal={selectedGoal}
                        setSelectedGoal={SetSelectedGoal}
                        handleSubmit={handleSubmit}
                    />
                )}
                {activeForm === "subtask" && (
                    <SubTaskForm
                        title={title}
                        setTitle={setTitle}
                        description={description}
                        setDescription={setDescription}
                        tasks={tasks}
                        selectedTask={selectedTask}
                        setSelectedTask={setSelectedTask}
                        handleSubmit={handleSubmit}
                    />
                )}
            </div>
        </div>
    );
}