import { useApp } from "../context/context"
import "../styles/components.css"
import { CreateSuccessList, SuccessChartShow } from "./subComponents/successBar"


export default function PieChart() {
    return (
        <div className="comp">
            Pie chart
        </div>
    )
}

export function CreateSuccess() {
    return (
        <>
            <CreateSuccessList />
        </>
    )
}

export function SuccessChart() {
    return (
        <>
            <SuccessChartShow />
        </>
    )
}