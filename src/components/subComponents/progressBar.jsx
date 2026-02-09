import { fetchGoals } from "../../indexeddb/dbFetch"
import { useApp } from "../../context/context"
import { useEffect, useState } from "react";
import { db } from "../../indexeddb/db";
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
  const [goalProgressMap, setGoalProgressMap] = useState({});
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

  useEffect(() => {
    if (!goals.length || !userId) return;

    async function calculateGoalProgress() {
      const progress = {};

      for (const goal of goals) {
        const tasks = await db.task
          .where("goalId")
          .equals(String(goal.id))
          .toArray();

        if (!tasks.length) {
          progress[goal.id] = 0;
          continue;
        }

        const history = await db.taskHistory
          .where("goalId")
          .equals(String(goal.id))
          .toArray();

        let completedDaysCount = 0;
        const byDate = {};

        history.forEach(h => {
          if (h.status !== "completed") return;

          if (!byDate[h.date]) {
            byDate[h.date] = new Set();
          }

          byDate[h.date].add(String(h.taskId));
        });

        Object.keys(byDate).forEach(dateStr => {
          const completedTaskIds = byDate[dateStr];

          const allDone = tasks.every(t =>
            completedTaskIds.has(String(t.id))
          );

          if (allDone) {
            completedDaysCount++;
          }
        });

        progress[goal.id] = completedDaysCount * DAY_WIDTH;
      }

      setGoalProgressMap(progress);
    }

    calculateGoalProgress();
  }, [goals, userId]);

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
                <div
                  className="goalBarFill"
                  style={{
                    width: `${goalProgressMap[goal.id] || 0}px`
                  }}
                />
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

function normalizeDateOnly(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getDateKeyOnly(date) {
  return date.toISOString().split("T")[0];
}