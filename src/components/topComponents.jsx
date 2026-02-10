import "../styles/components.css"
import ProgressBarYear from "./subComponents/progressBar";
import { CreateSettings } from "./subComponents/creatingSection";
import TaskAndSubtask from "./subComponents/taskAndSubtask";
import { Notes } from "./subComponents/notes";

export default function TimeLineComponent() {
    const year = new Date().getFullYear();

    return (
        <div className="comp">
            <div className="yearDisplay">
                <h3>
                    {year}
                </h3>
                <div className="barArea">
                    <ProgressBarYear />
                </div>
            </div>
        </div>
    )
}


export function CreateGoal() {
    return (
        <>
            <CreateSettings />
        </>
    );
}

export function AllTaskAndSubtask() {
    return (
        <>
            <TaskAndSubtask />
        </>
    )
}

export function AllNotes(){
    return(
        <>
            <Notes/>
        </>
    )
}