import { useApp } from "../context/context"
import { GiHamburgerMenu } from "react-icons/gi";
import { TbBurger } from "react-icons/tb";
import "../styles/home.css"
import { useState } from "react";
import TimeLineComponent, { CreateGoal, AllTaskAndSubtask, AllNotes } from "../components/topComponents";
import { CreateSuccess, SuccessChart } from "../components/bottomLeftComponents";
import WaterCount from "../components/bottomRightComponents";
import { db } from "../indexeddb/db";

const exportToJSON = async () => {
    try {
        const data = {
            users: await db.users.toArray(),
            goals: await db.goals.toArray(),
            task: await db.task.toArray(),
            subTask: await db.subTask.toArray(),
            taskHistory: await db.taskHistory.toArray(),
            schedules: await db.schedules.toArray(),
            notes: await db.notes.toArray(),
            noteContexts: await db.noteContexts.toArray(),
            workout: await db.workout.toArray(),
            foodIntake: await db.foodIntake.toArray(),
            learnSkills: await db.learnSkills.toArray(),
            checkPoints: await db.checkPoints.toArray(),
            successChecklist: await db.successChecklist.toArray(),
            dailyTimeTable: await db.dailyTimeTable.toArray(),
            anyTracker: await db.anyTracker.toArray(),
            visionBoard: await db.visionBoard.toArray(),
            weightBoard: await db.weightBoard.toArray(),
            media: await db.media.toArray()
        };

        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: "application/json" });

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");

        a.href = url;
        a.download = `myPlan-backup-${new Date().toISOString().split("T")[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
    } catch (err) {
        console.error("Export failed", err);
        alert("Failed to export data");
    }
};


const importFromJSON = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";

    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const text = await file.text();
            const data = JSON.parse(text);

            // 🚨 clear existing data (important)
            await db.transaction("rw",
                db.users,
                db.goals,
                db.task,
                db.subTask,
                db.taskHistory,
                db.schedules,
                db.notes,
                db.noteContexts,
                db.workout,
                db.foodIntake,
                db.learnSkills,
                db.checkPoints,
                db.successChecklist,
                db.dailyTimeTable,
                db.anyTracker,
                db.visionBoard,
                db.weightBoard,
                db.media,
                async () => {

                    await db.users.clear();
                    await db.goals.clear();
                    await db.task.clear();
                    await db.subTask.clear();
                    await db.taskHistory.clear();
                    await db.schedules.clear();
                    await db.notes.clear();
                    await db.noteContexts.clear();
                    await db.workout.clear();
                    await db.foodIntake.clear();
                    await db.learnSkills.clear();
                    await db.checkPoints.clear();
                    await db.successChecklist.clear();
                    await db.dailyTimeTable.clear();
                    await db.anyTracker.clear();
                    await db.visionBoard.clear();
                    await db.weightBoard.clear();
                    await db.media.clear();

                    // restore data
                    if (data.users) await db.users.bulkAdd(data.users);
                    if (data.goals) await db.goals.bulkAdd(data.goals);
                    if (data.task) await db.task.bulkAdd(data.task);
                    if (data.subTask) await db.subTask.bulkAdd(data.subTask);
                    if (data.taskHistory) await db.taskHistory.bulkAdd(data.taskHistory);
                    if (data.schedules) await db.schedules.bulkAdd(data.schedules);
                    if (data.notes) await db.notes.bulkAdd(data.notes);
                    if (data.noteContexts) await db.noteContexts.bulkAdd(data.noteContexts);
                    if (data.workout) await db.workout.bulkAdd(data.workout);
                    if (data.foodIntake) await db.foodIntake.bulkAdd(data.foodIntake);
                    if (data.learnSkills) await db.learnSkills.bulkAdd(data.learnSkills);
                    if (data.checkPoints) await db.checkPoints.bulkAdd(data.checkPoints);
                    if (data.successChecklist) await db.successChecklist.bulkAdd(data.successChecklist);
                    if (data.dailyTimeTable) await db.dailyTimeTable.bulkAdd(data.dailyTimeTable);
                    if (data.anyTracker) await db.anyTracker.bulkAdd(data.anyTracker);
                    if (data.visionBoard) await db.visionBoard.bulkAdd(data.visionBoard);
                    if (data.weightBoard) await db.weightBoard.bulkAdd(data.weightBoard);
                    if (data.media) await db.media.bulkAdd(data.media);
                }
            );

            alert("Data restored successfully. Reloading app…");
            window.location.reload();
        } catch (err) {
            console.error("Import failed", err);
            alert("Invalid or corrupted JSON file");
        }
    };

    input.click();
};

const SideSlide = ({ isOpen, onClose, children }) => {
    if (!isOpen) return null


    return (
        <div className="sideContainer active">
            <div className="dullBackground" onClick={onClose}>
            </div>
            <ul>
                {children}
            </ul>
        </div>
    )
}

export default function Home() {
    const { userName } = useApp()

    const [activeSlider, setActiveSlider] = useState(null);
    const [topSecId, setTopSecId] = useState("1")
    const [leftSecId, setLeftSecId] = useState("3")
    const [rightSecId, setRightSecId] = useState("1")

    const toggleSlider = (sliderName) => {
        setActiveSlider(activeSlider === sliderName ? null : sliderName)
    }

    const TopSec = () => {

        if (topSecId === "1") {
            return <TimeLineComponent />
        }
        if (topSecId === "2") {
            return <CreateGoal />
        }
        if (topSecId === "3") {
            return <AllTaskAndSubtask />
        }
        if(topSecId === "4"){
            return <AllNotes/>
        }

    }

    const LeftSec = () => {

        if (leftSecId === "2") {
            return <CreateSuccess />
        }
        if (leftSecId === "3") {
            return <SuccessChart />
        }

    }

    const RightSec = () => {

        if (rightSecId === "1") {
            return <WaterCount />
        }

    }
    const date = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    return (
        <div className="homeContainer">
            <div className="topBar">
                <h3>
                    {userName}
                </h3>
            </div>
            <div className="topContainer">
                <div className="subContainer">
                    <nav className="navBar">
                        <h5 className="currentDate">
                            {date}
                        </h5>
                        <span className="buttonContainer" onClick={() => toggleSlider('top')}>
                            <GiHamburgerMenu />
                        </span>
                        <SideSlide
                            isOpen={activeSlider === 'top'}
                            onClose={() => setActiveSlider(null)}
                        >
                            <li onClick={() => { setTopSecId("1"); setActiveSlider(null) }}>
                                Time line
                            </li>
                            <li onClick={() => { setTopSecId("2"); setActiveSlider(null) }}>
                                Make plan
                            </li>
                            <li onClick={() => { setTopSecId("3"); setActiveSlider(null) }}>
                                Tasks & Sub task
                            </li>
                            <li onClick={() => { setTopSecId("4"); setActiveSlider(null) }}>
                                notes
                            </li>

                            <li onClick={exportToJSON}>
                                Save data (JSON)
                            </li>
                            <li onClick={importFromJSON}>
                                Get data (JSON)
                            </li>
                        </SideSlide>
                    </nav>
                    <TopSec />
                </div>
            </div>
            <div className="bottomContainer">
                <div className="leftContainer">
                    <div className="subContainer">
                        <nav className="navBar">
                            <span className="buttonContainer" onClick={() => toggleSlider('left')}>
                                <GiHamburgerMenu />
                            </span>
                            <SideSlide
                                isOpen={activeSlider === 'left'}
                                onClose={() => setActiveSlider(null)}
                            >
                                <li onClick={() => { setLeftSecId("2"); setActiveSlider(null) }}>create success</li>
                                <li onClick={() => { setLeftSecId("3"); setActiveSlider(null) }}>Success chart</li>
                            </SideSlide>
                        </nav>
                        <LeftSec />
                    </div>
                </div>
                <div className="rightContainer">
                    <div className="subContainer">
                        <nav className="navBar">
                            <span className="buttonContainer" onClick={() => toggleSlider('right')}>
                                <TbBurger />
                            </span>
                            <SideSlide
                                isOpen={activeSlider === 'right'}
                                onClose={() => setActiveSlider(null)}
                            >
                                <li onClick={() => { setRightSecId("1"); setActiveSlider(null) }}>
                                    Water Count
                                </li>
                                <li onClick={() => { setRightSecId("2"); setActiveSlider(null) }}>
                                    Food ate
                                </li>
                            </SideSlide>
                        </nav>
                        <RightSec />
                    </div>
                </div>
            </div>
        </div>
    )
}