import {db} from "./db"

const now = () => Date.now();

const baseFields = () => ({
    createdAt: now(),
    updatedAt: now(),
    needsBackup: true,
    deletedAt: null
});

export async function createUser(username) {
    const existing = await db.users.where("username").equals(username).first();
    if (existing) return existing;

    const user = {
        id: crypto.randomUUID(),
        username,
        ...baseFields()
    };
    await db.users.put(user);
    console.log(user);
    localStorage.setItem("activeUserId", user.id);
    return user;
}

export async function createGoal(
    userId,
    title,
    description,
    status,
    startingDate,
    endDate,
    type
){
    const goal = {
        userId,
        title,
        description,
        status,
        startingDate,
        endDate,
        type,
        ...baseFields()
    };
    await db.goals.put(goal);
    return goal;
}

export async function createTask(
    userId,
    goalId,
    title,
    description,
    repetition,
    status
) {

    const task = {
        userId,
        goalId,
        title,
        description,
        repetition,
        status,
        ...baseFields()
    };
    await db.task.put(task);
    return task;
}

export async function createSubTask(
    userId,
    taskId,
    title,
    description,
    status
) {
    const subTask = {
        userId,
        taskId,
        title,
        description,
        status,
        ...baseFields()
    };
    await db.subTask.put(subTask);
    return subTask;
}

export async function createSchedules(
    userId,
    title,
    description,
    repetition,
    startTime,
    endTime,
    timezone
) {
    const schedule = {
        userId,
        title,
        description,
        repetition,
        startTime,
        endTime,
        timezone,
        ...baseFields()
    };
    await db.schedules.put(schedule);
    return schedule;  
}

export async function createNotes(
    userId,
    title,
    description
) {
    const note = {
        userId,
        title,
        description,
        ...baseFields()
    };
    await db.notes.put(note);
    return note;
}

export async function createNoteContexts(
    userId,
    notesId,
    context,
    order
) {
    const noteContexts = {
        id: crypto.randomUUID(),
        userId,
        notesId,
        context,
        order,
        ...baseFields()
    };
    await db.noteContexts.put(noteContexts);
    return noteContexts;
}

export async function createWorkout(
    userId,
    title,
    description,
    AddedIn,
    category
) {
    const workout = {
        userId,
        title,
        description,
        AddedIn,
        category,
        ...baseFields()
    };
    await db.workout.put(workout);
    return workout;
}

export async function createFoodIntake(
    userId,
    context
) {
    const foodIntake = {
        userId,
        context,
        ...baseFields()
    };
    await db.foodIntake.put(foodIntake);
    return foodIntake;
}

export async function createLearnSkills(
    userId,
    purpose,
    description,
    category,
    topics
) {
    const learnSkill = {
        userId,
        purpose,
        description,
        category,
        topics,
        ...baseFields()
    };
    await db.learnSkills.put(learnSkill);
    return learnSkill;
}

export async function createCheckPoints(
    userId,
    title,
    description,
    checkPoints
) {
    const checkPoint = {
        userId,
        title,
        description,
        checkPoints,
        ...baseFields()
    };
    await db.checkPoints.put(checkPoint);
    return checkPoint;
}

export async function createSuccessChecklist(
    userId,
    title,
    description,
    status,
    completedAt
) {
    const successChecklist = {
        userId,
        title,
        description,
        status,
        completedAt,
        ...baseFields()
    };
    await db.successChecklist.put(successChecklist);
    return successChecklist;
}

export async function createDailyTimeTable(
    userId,
    taskId,
    date,
    startTime,
    endTime,
    status
) {
    const dailyTimeTable = {
        userId,
        taskId,
        date,
        startTime,
        endTime,
        status,
        ...baseFields()
    };
    await db.dailyTimeTable.put(dailyTimeTable);
    return dailyTimeTable;
}

export async function createAnyTracker(
    userId,
    title,
    description,
    needed,
    got,
    unit
) {
    const anyTracker = {
        userId,
        title,
        description,
        needed,
        got,
        unit,
        ...baseFields()
    };
    await db.anyTracker.put(anyTracker);
    return anyTracker;
}

export async function createVisionBoard(
    userId,
    title,
    description,
    category
) {
    const visionBoard = {
        userId,
        title,
        description,
        category,
        ...baseFields()
    };
    await db.visionBoard.put(visionBoard);
    return visionBoard;
}

export async function createWeightBoard(
    userId,
    title,
    workoutId,
    description,
    value,
    unit,
    date
) {
    const weightBoard = {
        userId,
        title,
        workoutId,
        description,
        value,
        unit,
        date,
        ...baseFields()
    };
    await db.weightBoard.put(weightBoard);
    return weightBoard;
}

export async function addMedia(
    userId,
    linkedType,
    linkedId,
    blob,
    order = 0
) {
    const media = {
        id: crypto.randomUUID(),
        userId,
        linkedType,
        linkedId,
        blob,
        order,
        ...baseFields()
    };
    await db.media.put(media);
    return media;
}