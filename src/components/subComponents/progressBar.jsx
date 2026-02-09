import { fetchGoals } from "../../indexeddb/dbFetch"
import { useApp } from "../../context/context"
import { useEffect, useState } from "react";
import "../../styles/components.css"


function GetAllMonthsInWords() {
  const DAY_WIDTH = 3;

  const today = new Date();
  const year = today.getFullYear();

  const startOfYear = new Date(year, 0, 1);
  const daysElapsedThisYear =
    Math.floor((today - startOfYear) / (1000 * 60 * 60 * 24)) + 1;

  let daysBeforeMonth = 0;

  const months = Array.from({ length: 12 }, (_, monthIndex) => {
    const date = new Date(year, monthIndex, 1);

    const name = date.toLocaleDateString(undefined, { month: "short" });
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    const filledDays = Math.min(
      Math.max(daysElapsedThisYear - daysBeforeMonth, 0),
      daysInMonth
    );

    const totalWidth = daysInMonth * DAY_WIDTH;
    const filledWidth = filledDays * DAY_WIDTH;

    daysBeforeMonth += daysInMonth;

    return {
      name,
      totalWidth,
      filledWidth
    };
  });

  return (
    <div className="timeScaleWrapper">
      {months.map((month, index) => (
        <div
          key={index}
          className="timeScale"
          style={{ width: `${month.totalWidth}px` }}
        >
          <div
            className="barFill"
            style={{ width: `${month.filledWidth}px` }}
          />
          <span className="monthLabel">{month.name}</span>
        </div>
      ))}
    </div>
  );
}

function getDayOffsetFromYearStart(date, year) {
  const startOfYear = new Date(year, 0, 1);
  return Math.floor((date - startOfYear) / (1000 * 60 * 60 * 24));
}


function LoadingBars() {
  const { userId } = useApp();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const DAY_WIDTH = 3;
  const year = new Date().getFullYear();

  useEffect(() => {
    if (!userId) return;

    const loadGoals = async () => {
      const data = await fetchGoals(userId);
      setGoals(data || []);
      setLoading(false);
    };

    loadGoals();
  }, [userId]);

  if (loading) return <div>loading...</div>;

  return (
    <div className="progressBar">
      {goals.map(goal => {
        const start = new Date(goal.startingDate);
        const end = new Date(goal.endDate);

        const startOffsetDays = getDayOffsetFromYearStart(start, year);
        const durationDays =
          Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

        const left = startOffsetDays * DAY_WIDTH;
        const width = durationDays * DAY_WIDTH;

        return (
          <div key={goal.id} className="goalRow">
            <div className="goalTimeline">
              <div
                className="goalBar"
                style={{
                  left: `${left}px`,
                  width: `${width}px`
                }}
              >
                <span className="goalBarTitle">
                  {goal.title}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProgressBarYear() {
    return (
        <div className="timeContainer">
            <GetAllMonthsInWords />
            <LoadingBars />
        </div>
    )
}