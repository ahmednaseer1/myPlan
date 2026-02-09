import { db } from "./db"

export async function fetchUsername(userId) {
    return await db.users.get(userId);

}

export async function fetchGoals(userId) {
    return await db.goals
        .where("userId")
        .equals(userId)
        .filter(goal => goal.deletedAt === null)
        .toArray();
}

export async function fetchTask(userId) {
    return await db.task
        .where("userId")
        .equals(userId)
        .filter(task => task.deletedAt === null)
        .toArray();
}

export async function fetchSubTask(userId) {
    return await db.subTask
        .where("userId")
        .equals(userId)
        .filter(subTask => subTask.deletedAt === null)
        .toArray();
}

export async function fetchSchedules(userId) {
    return await db.schedules
        .where("userId")
        .equals(userId)
        .filter(schedules => schedules.deletedAt === null)
        .toArray();
}

export async function fetchNotes(userId) {
    return await db.notes
        .where("userId")
        .equals(userId)
        .filter(note => note.deletedAt === null)
        .toArray();
}

export async function fetchNoteContexts(userId) {
    return await db.noteContexts
        .where("userId")
        .equals(userId)
        .filter(noteContext => noteContext.deletedAt === null)
        .toArray();
}

export async function fetchWorkout(userId) {
    return await db.workout
        .where("userId")
        .equals(userId)
        .filter(workout => workout.deletedAt === null)
        .toArray();
}

export async function fetchFoodIntake(userId) {
    return await db.foodIntake
        .where("userId")
        .equals(userId)
        .filter(foodIntake => foodIntake.deletedAt === null)
        .toArray();
}

export async function fetchlearnSkills(userId) {
    return await db.learnSkills
        .where("userId")
        .equals(userId)
        .filter(learnSkill => learnSkill.deletedAt === null)
        .toArray();
}

export async function fetchCheckPoints(userId) {
    return await db.checkPoints
        .where("userId")
        .equals(userId)
        .filter(checkPoint => checkPoint.deletedAt === null)
        .toArray();
}

export async function fetchSuccessChecklist(userId) {
    return await db.successChecklist
        .where("userId")
        .equals(userId)
        .filter(successChecklist => successChecklist.deletedAt === null)
        .toArray();
}

export async function fetchDailyTimeTable(userId) {
    return await db.dailyTimeTable
        .where("userId")
        .equals(userId)
        .filter(dailyTimeTable => dailyTimeTable.deletedAt === null)
        .toArray();
}

export async function fetchAnyTracker(userId) {
    return await db.anyTracker
        .where("userId")
        .equals(userId)
        .filter(anyTracker => anyTracker.deletedAt === null)
        .toArray();
}

export async function fetchVisionBoard(userId) {
    return await db.visionBoard
        .where("userId")
        .equals(userId)
        .filter(visionBoard => visionBoard.deletedAt === null)
        .toArray();
}

export async function fetchWeightBoard(userId) {
    return await db.weightBoard
        .where("userId")
        .equals(userId)
        .filter(weightBoard => weightBoard.deletedAt === null)
        .toArray();
}

export async function fetchMedia(userId) {
    return await db.media
        .where("userId")
        .equals(userId)
        .filter(media => media.deletedAt === null)
        .toArray();
}